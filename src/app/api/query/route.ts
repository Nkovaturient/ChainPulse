import { classifyIntent } from '@/lib/agent';
import { fetchForIntents } from '@/lib/fetch-intents';
import { assertChatModelReady, ChatModelError } from '@/lib/chat-completion';
import { reasoningEffortFor, resolveChatModel } from '@/lib/chat-models';
import { TOKEN_BUDGETS } from '@/lib/agent-config';
import { generateSummary, type HistoryTurn } from '@/lib/summarizer';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  addMessage,
  autoTitleSession,
  createSession,
  getRecentContext,
} from '@/lib/chat-storage';
import { computeEntitlements } from '@/lib/tier';
import { checkAndConsumeQuota } from '@/lib/rate-limit';
import type { QueryResponse, Language } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  let body: { query?: string; language?: Language; sessionId?: string; model?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const { query, language: clientLang, sessionId: incomingSessionId, model: requestedModel } = body;
  if (!query || typeof query !== 'string' || query.length > 500) {
    return Response.json({ error: 'Invalid query' }, { status: 400 });
  }

  // ── Auth + session ─────────────────────────────────────────────────────────
  const user = await getSessionUser();
  let sessionId = incomingSessionId ?? null;
  if (user && !sessionId) {
    const s = await createSession(user.sub, 'New chat', 'console');
    sessionId = s.id;
  }

  // ── Rate-limit check ───────────────────────────────────────────────────────
  if (user) {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.sub },
      select: { premiumExpiresAt: true, eliteExpiresAt: true },
    });
    const ent = computeEntitlements({
      premiumExpiresAt: dbUser?.premiumExpiresAt?.toISOString() ?? null,
      eliteExpiresAt: dbUser?.eliteExpiresAt?.toISOString() ?? null,
    });
    const quota = await checkAndConsumeQuota(user.sub, ent, 'console');
    if (!quota.allowed) {
      return Response.json(
        { error: 'Message limit reached. Upgrade to send more.', resetAt: quota.resetAt, limit: quota.limit },
        { status: 429 },
      );
    }
  }

  try {
    assertChatModelReady();
  } catch (err) {
    if (err instanceof ChatModelError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  let history: HistoryTurn[] = [];
  if (user && sessionId) history = await getRecentContext(sessionId, 4);

  if (user && sessionId) {
    await addMessage(sessionId, 'user', query);
    if (history.length === 0) await autoTitleSession(sessionId, query);
  }

  // Keyword route — no Claude classifier. Data fetches stay in code; the selected model only synthesizes.
  const route = classifyIntent(query, clientLang);
  const lang: Language = route.language || clientLang || 'en';
  const model = resolveChatModel(requestedModel, route.complexity);
  const { data, errors } = await fetchForIntents(route);

  let response: QueryResponse;
  try {
    const summary = await generateSummary(data, lang, query, history, {
      model,
      maxCompletionTokens: route.complexity === 'complex' ? TOKEN_BUDGETS.agent : TOKEN_BUDGETS.synthesize,
      reasoningEffort: reasoningEffortFor(model, route.complexity),
    });
    response = { ...data, summary, language: lang, errors };
  } catch (err) {
    if (err instanceof ChatModelError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  // ── Persist assistant message ──────────────────────────────────────────────
  let assistantMessageId: string | undefined;
  if (user && sessionId) {
    const stored = await addMessage(sessionId, 'assistant', response.summary, response);
    assistantMessageId = stored.id;
  }

  return Response.json({
    ...response,
    sessionId,
    assistantMessageId,
    mode: route.complexity,
  });
}
