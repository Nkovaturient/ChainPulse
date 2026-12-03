/**
 * Explorer-scoped agent: answers natural-language questions about a specific wallet.
 * Snapshot-first architecture — tools only for drill-down the snapshot lacks.
 */
import type { Language } from '@/types';
import { buildExplorerSystem, languageName } from '@/lib/agent-prompts';
import { TOKEN_BUDGETS } from '@/lib/agent-config';
import { completeChat } from '@/lib/chat-completion';
import { reasoningEffortFor, type ChatModelSpec, type Complexity } from '@/lib/chat-models';
import { CHAINS, type ChainKey, isChainKey } from './chains';
import {
  getNativeBalance,
  getRecentTransactions,
  getTokenTransfers,
} from './etherscan-v2';
import { fetchNativePrices } from './valuation';
import type { WalletReport } from './types';

type DrillTool = 'get_native_balance' | 'get_recent_transactions' | 'get_token_transfers';

function wrapPayload(source: string, data: unknown): string {
  return JSON.stringify({ source, fetchedAt: new Date().toISOString(), data });
}

interface ExecResult {
  payload: string;
  error?: { key: string; msg: string };
}

async function executeTool(name: DrillTool, input: unknown, address: string): Promise<ExecResult> {
  const args = (input ?? {}) as Record<string, unknown>;
  const chain = String(args.chain ?? '');
  if (!isChainKey(chain)) {
    return { payload: wrapPayload('explorer', { error: 'invalid chain' }) };
  }

  try {
    switch (name) {
      case 'get_native_balance': {
        const [amount, prices] = await Promise.all([
          getNativeBalance(address, chain),
          fetchNativePrices(),
        ]);
        const price = prices[chain] ?? 0;
        return {
          payload: wrapPayload('etherscan', {
            chain,
            amount: amount ?? 0,
            symbol: CHAINS.find((c) => c.key === chain)!.nativeSymbol,
            pricePerUnit: price,
            usdValue: (amount ?? 0) * Number(price),
          }),
        };
      }
      case 'get_recent_transactions': {
        const limit = Math.min(Number(args.limit ?? 10), 25);
        const txns = await getRecentTransactions(address, chain, limit);
        return { payload: wrapPayload('etherscan', txns) };
      }
      case 'get_token_transfers': {
        const limit = Math.min(Number(args.limit ?? 25), 100);
        const transfers = await getTokenTransfers(address, chain, limit);
        return { payload: wrapPayload('etherscan', transfers) };
      }
      default: {
        const exhaustive: never = name;
        return { payload: wrapPayload('explorer', { error: `unknown tool: ${exhaustive}` }) };
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'fetch failed';
    return { payload: wrapPayload(name, { error: msg }), error: { key: name, msg } };
  }
}

export interface ExplorerAgentResult {
  summary: string;
  errors: Record<string, string>;
  iterations: number;
}

function drillToolsForQuery(query: string): DrillTool[] {
  const tools: DrillTool[] = [];
  if (/\b(tx|txs|transaction|transactions|activity|biggest|largest|last week|recent)\b/i.test(query)) {
    tools.push('get_recent_transactions');
  }
  if (/\b(token|tokens|transfer|transfers|stablecoin|erc-?20|airdrop|holdings?)\b/i.test(query)) {
    tools.push('get_token_transfers');
  }
  if (/\b(balance|native)\b/i.test(query)) tools.push('get_native_balance');
  return tools;
}

function chainsForDrilldown(query: string, snapshot: WalletReport): ChainKey[] {
  const named = chainKeysFromQuery(query);
  if (named?.length) return named.slice(0, 2);
  const top = [...snapshot.perChain].sort((a, b) => b.totalUsd - a.totalUsd)[0];
  return top ? [top.chain] : [];
}

export async function runExplorerAgent(
  address: string,
  query: string,
  snapshot: WalletReport,
  history: Array<{ role: 'user' | 'assistant'; text: string }>,
  language: Language,
  model: ChatModelSpec,
  complexity: Complexity,
): Promise<ExplorerAgentResult> {
  const errors: Record<string, string> = {};
  const tools = drillToolsForQuery(query);
  const chains = tools.length ? chainsForDrilldown(query, snapshot) : [];
  const prefetched: unknown[] = [];

  for (const chain of chains) {
    for (const name of tools) {
      const limit = name === 'get_token_transfers' ? 12 : 8;
      const result = await executeTool(name, { chain, limit }, address);
      if (result.error) errors[result.error.key] = result.error.msg;
      prefetched.push(JSON.parse(result.payload) as unknown);
    }
  }

  const system = `${buildExplorerSystem(address, languageName(language), snapshot)}

This turn has no tool calls. Answer only from the snapshot above and the prefetched rows in the user message. If a figure is absent, say so.`;

  const summary = await completeChat({
    model,
    system,
    history,
    user: `User asked: '${query}'.\n\nPrefetched rows (cite these, do not invent others):\n${JSON.stringify(prefetched)}`,
    maxCompletionTokens: TOKEN_BUDGETS.explorer,
    reasoningEffort: reasoningEffortFor(model, complexity),
  });

  return { summary: summary.trim(), errors, iterations: 1 };
}

export function chainKeysFromQuery(query: string): ChainKey[] | undefined {
  const q = query.toLowerCase();
  const matched: ChainKey[] = [];
  for (const c of CHAINS) {
    if (q.includes(c.key) || q.includes(c.short.toLowerCase()) || q.includes(c.name.toLowerCase())) {
      matched.push(c.key);
    }
  }
  return matched.length ? matched : undefined;
}
