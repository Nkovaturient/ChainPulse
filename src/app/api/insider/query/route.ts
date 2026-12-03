import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import {
  addMessage,
  autoTitleSession,
  createSession,
  getRecentContext,
  getSessionSummary,
  verifySessionOwnership,
} from '@/lib/chat-storage';
import { computeEntitlements } from '@/lib/tier';
import { checkAndConsumeQuota } from '@/lib/rate-limit';
import { getRecentAlerts } from '@/lib/insider/alerts';
import { classifyInsiderIntent } from '@/lib/insider/router';
import { maybeRefreshSessionSummary } from '@/lib/insider/session-summary';
import { synthesizeInsiderFromAlerts } from '@/lib/insider/synthesizer';
import { fetchForIntents } from '@/lib/fetch-intents';
import { assertChatModelReady, ChatModelError } from '@/lib/chat-completion';
import { reasoningEffortFor, resolveChatModel } from '@/lib/chat-models';
import { TOKEN_BUDGETS } from '@/lib/agent-config';
import { buildEvidenceFromAgent, mergeEvidence } from '@/lib/insider/citations';
import { hasInsiderAccess } from '@/lib/insider/access';
import { isInsiderCategoryFilter, type InsiderCategoryFilter } from '@/lib/insider/categories';
import type { InsiderEvidence, Language } from '@/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (!(await hasInsiderAccess(session.sub))) {
    return NextResponse.json({ error: 'Elite access required.' }, { status: 403 });
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { premiumExpiresAt: true, eliteExpiresAt: true },
  });
  const ent = computeEntitlements({
    premiumExpiresAt: dbUser?.premiumExpiresAt?.toISOString() ?? null,
    eliteExpiresAt: dbUser?.eliteExpiresAt?.toISOString() ?? null,
  });

  const effectiveEnt = { ...ent, eliteActive: true };
  const quota = await checkAndConsumeQuota(session.sub, effectiveEnt, 'insider');
  if (!quota.allowed) {
    return NextResponse.json({ error: 'Message limit reached.', resetAt: quota.resetAt }, { status: 429 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    query?: string;
    language?: Language;
    sessionId?: string;
    category?: string;
    model?: string;
  };
  const { query, language = 'en', sessionId: incomingSessionId, category: rawCategory, model: requestedModel } = body;
  if (!query || typeof query !== 'string' || query.length > 500) {
    return NextResponse.json({ error: 'Invalid query.' }, { status: 400 });
  }

  const category: InsiderCategoryFilter =
    rawCategory && isInsiderCategoryFilter(rawCategory) ? rawCategory : 'all';

  let sessionId = incomingSessionId ?? null;
  if (sessionId) {
    const ok = await verifySessionOwnership(sessionId, session.sub, 'insider');
    if (!ok) return NextResponse.json({ error: 'Session not found.' }, { status: 404 });
  } else {
    const created = await createSession(session.sub, 'New chat', 'insider');
    sessionId = created.id;
  }

  try {
    assertChatModelReady();
  } catch (err) {
    if (err instanceof ChatModelError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  const history = await getRecentContext(sessionId, 4);
  const sessionSummary = await getSessionSummary(sessionId);

  await addMessage(sessionId, 'user', query);
  if (history.length === 0) await autoTitleSession(sessionId, query);

  const route = classifyInsiderIntent(query, language);
  const lang: Language = route.language || language;
  const model = resolveChatModel(requestedModel, route.complexity);
  const mode: 'simple' | 'complex' = route.complexity;

  const alerts = await getRecentAlerts(50, category);
  let liveData: Awaited<ReturnType<typeof fetchForIntents>>['data'] | undefined;
  let errors: Record<string, string> = {};
  if (route.complexity === 'complex' && route.intents.length) {
    const live = await fetchForIntents(route);
    liveData = live.data;
    errors = live.errors;
  }

  let summary = '';
  let evidence: InsiderEvidence = { citations: [] };
  try {
    const result = await synthesizeInsiderFromAlerts(query, alerts, lang, history, category, {
      model,
      maxCompletionTokens: route.complexity === 'complex' ? TOKEN_BUDGETS.insider : TOKEN_BUDGETS.synthesize,
      reasoningEffort: reasoningEffortFor(model, route.complexity),
      liveData,
      sessionSummary,
    });
    summary = result.summary;
    evidence = liveData
      ? mergeEvidence(result.evidence, buildEvidenceFromAgent(liveData, category))
      : result.evidence;
  } catch (err) {
    if (err instanceof ChatModelError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    errors.synthesize = err instanceof Error ? err.message : 'synthesis failed';
  }

  const stored = await addMessage(sessionId, 'assistant', summary || '(no response)', evidence);
  await maybeRefreshSessionSummary(sessionId, model);

  return NextResponse.json({
    summary,
    evidence,
    errors,
    sessionId,
    assistantMessageId: stored.id,
    mode,
    category,
  });
}
