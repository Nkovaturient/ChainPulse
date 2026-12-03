import { CONTEXT_LIMITS } from '@/lib/agent-config';

export interface TextTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface HistoryTrimOptions {
  historyTurns?: number;
  historyCharsPerTurn?: number;
}

/** Trim history for LLM context — full messages remain in DB / UI */
export function trimHistoryForModel(
  turns: TextTurn[],
  opts?: HistoryTrimOptions,
): TextTurn[] {
  const historyTurns = opts?.historyTurns ?? CONTEXT_LIMITS.historyTurns;
  const cap = opts?.historyCharsPerTurn ?? CONTEXT_LIMITS.historyCharsPerTurn;
  return turns.slice(-historyTurns).map((t) => ({
    role: t.role,
    text: t.text.length > cap ? t.text.slice(0, cap - 1) + '…' : t.text,
  }));
}

/** ~3 characters per token, tighter than the usual 4, so we stay under the budget. */
const CHARS_PER_TOKEN = 3;

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / CHARS_PER_TOKEN);
}

export interface BudgetMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Fit one provider request to an input-token budget.
 * Keeps the system prompt and the newest user turn, then the newest history that still fits.
 * Full transcripts stay in the database and the UI.
 */
export function fitMessagesToBudget(opts: {
  system: string;
  history: TextTurn[];
  user: string;
  inputBudgetTokens: number;
}): BudgetMessage[] {
  const budget = Math.max(256, opts.inputBudgetTokens);
  let system = opts.system;
  let systemTokens = estimateTokens(system);
  if (systemTokens > budget - 128) {
    system = system.slice(0, (budget - 128) * CHARS_PER_TOKEN);
    systemTokens = estimateTokens(system);
  }

  let user = opts.user;
  const userRoom = Math.max(64, budget - systemTokens);
  if (estimateTokens(user) > userRoom) {
    user = user.slice(0, userRoom * CHARS_PER_TOKEN);
  }
  let used = systemTokens + estimateTokens(user);

  const kept: TextTurn[] = [];
  for (let i = opts.history.length - 1; i >= 0; i--) {
    const turn = opts.history[i];
    if (!turn) continue;
    const tokens = estimateTokens(turn.text);
    if (used + tokens > budget) break;
    kept.push(turn);
    used += tokens;
  }
  kept.reverse();

  return [
    { role: 'system', content: system },
    ...kept.map((turn) => ({ role: turn.role, content: turn.text })),
    { role: 'user', content: user },
  ];
}
