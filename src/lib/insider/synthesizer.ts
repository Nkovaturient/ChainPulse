import { buildInsiderAlertSynthesizerSystem } from '@/lib/insider/system-prompt';
import { categorySystemNote, type InsiderCategoryFilter } from '@/lib/insider/categories';
import { buildEvidenceFromAlerts } from '@/lib/insider/citations';
import { languageName } from '@/lib/agent-prompts';
import { INSIDER_LIMITS } from '@/lib/agent-config';
import { completeChat } from '@/lib/chat-completion';
import type { ChatModelSpec, ReasoningEffort } from '@/lib/chat-models';
import { compactForModel } from '@/lib/compact-payload';
import type { HistoryTurn } from '@/lib/summarizer';
import type { InsiderEvidence, Language, QueryResponse } from '@/types';
import type { InsiderAlert } from '@prisma/client';

function compactAlertsForModel(alerts: InsiderAlert[]) {
  return alerts.slice(0, INSIDER_LIMITS.maxAlertsForModel).map((a) => ({
    chain: a.chain,
    kind: a.kind,
    summary: a.summary,
    amountUsd: a.amountUsd,
    detectedAt: a.detectedAt.toISOString(),
    txHash: `${a.txHash.slice(0, 14)}…`,
    sourceUrl: a.sourceUrl,
  }));
}

export async function synthesizeInsiderFromAlerts(
  query: string,
  alerts: InsiderAlert[],
  language: Language,
  history: HistoryTurn[] = [],
  category: InsiderCategoryFilter = 'all',
  options: {
    model: ChatModelSpec;
    maxCompletionTokens: number;
    reasoningEffort: ReasoningEffort;
    liveData?: Partial<QueryResponse>;
    sessionSummary?: string | null;
  },
): Promise<{ summary: string; evidence: InsiderEvidence }> {
  const payload = {
    alerts: compactAlertsForModel(alerts),
    alertCount: alerts.length,
    live: options.liveData ? compactForModel(options.liveData) : undefined,
  };

  const memory = options.sessionSummary?.trim()
    ? `\n\nPRIOR SESSION CONTEXT (conversation memory — not live market data):\n${options.sessionSummary.trim()}`
    : '';

  const summary = await completeChat({
    model: options.model,
    system: buildInsiderAlertSynthesizerSystem(languageName(language)) + categorySystemNote(category) + memory,
    history,
    user: `User asked: '${query}'.\n\nCached insider alerts and any live fetches (cite these only — do not invent others):\n${JSON.stringify(payload)}`,
    maxCompletionTokens: options.maxCompletionTokens,
    reasoningEffort: options.reasoningEffort,
  });

  const evidence = buildEvidenceFromAlerts(alerts, category === 'all' ? undefined : category);
  return { summary, evidence };
}
