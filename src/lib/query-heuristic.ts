import type { IntentResult, Language } from '@/types';
import type { Complexity } from '@/lib/chat-models';

type Intent = IntentResult['intents'][number];

export interface ConsoleRoute extends IntentResult {
  complexity: Complexity;
}

export interface InsiderRoute {
  language: Language;
  complexity: Complexity;
  intents: Intent[];
  coins: string[];
}

const COIN_ALIASES: ReadonlyArray<readonly [string, string]> = [
  ['bitcoin', 'bitcoin'],
  ['ethereum', 'ethereum'],
  ['btc', 'bitcoin'],
  ['eth', 'ethereum'],
  ['solana', 'solana'],
  ['sol', 'solana'],
  ['aptos', 'aptos'],
  ['apt', 'aptos'],
  ['sui', 'sui'],
  ['arbitrum', 'arbitrum'],
  ['arb', 'arbitrum'],
  ['optimism', 'optimism'],
  ['op', 'optimism'],
  ['avalanche', 'avalanche-2'],
  ['avax', 'avalanche-2'],
  ['matic', 'matic-network'],
  ['polygon', 'matic-network'],
  ['injective', 'injective-protocol'],
  ['inj', 'injective-protocol'],
  ['celestia', 'celestia'],
  ['tia', 'celestia'],
  ['jupiter', 'jupiter-exchange-solana'],
  ['jup', 'jupiter-exchange-solana'],
  ['wif', 'dogwifcoin'],
  ['bonk', 'bonk'],
  ['pepe', 'pepe'],
  ['lido', 'lido-dao'],
  ['ldo', 'lido-dao'],
  ['chainlink', 'chainlink'],
  ['link', 'chainlink'],
  ['uniswap', 'uniswap'],
  ['uni', 'uniswap'],
  ['maker', 'maker'],
  ['mkr', 'maker'],
  ['dogecoin', 'dogecoin'],
  ['doge', 'dogecoin'],
  ['shib', 'shiba-inu'],
  ['cardano', 'cardano'],
  ['ada', 'cardano'],
  ['xrp', 'ripple'],
  ['polkadot', 'polkadot'],
  ['dot', 'polkadot'],
  ['cosmos', 'cosmos'],
  ['atom', 'cosmos'],
  ['sei', 'sei-network'],
  ['pyth', 'pyth-network'],
  ['near', 'near'],
];

const INTENT_PATTERNS: ReadonlyArray<{ intent: Intent; pattern: RegExp }> = [
  {
    intent: 'NEWS',
    pattern: /\b(news|headlines?|updates?)\b|what'?s happening|खबर|समाचार|সংবাদ|খবর/i,
  },
  {
    intent: 'WHALE',
    pattern: /\b(whales?|large (?:tx|transaction|transfer)s?|big flows?|on-chain moves?)\b|बड़े लेनदेन|বড় লেনদেন/i,
  },
  {
    intent: 'DEFI_TVL',
    pattern: /\b(defi|tvl|protocol rankings?|liquidity|total value locked)\b|डिफाई|टीवीएल/i,
  },
  {
    intent: 'STAKING',
    pattern: /\b(stak\w*|yields?|apy|yield farming)\b|स्टेकिंग|স্টেকিং/i,
  },
  {
    intent: 'GOVERNANCE',
    pattern: /\b(governance|proposals?|votes?|dao)\b/i,
  },
  {
    intent: 'PRICE',
    pattern: /\b(prices?|market ?cap|mcap|performance|bullish|bearish)\b|कीमत|भाव|দাম/i,
  },
];

const COMPLEX_PATTERN =
  /\b(compare|comparison|versus|vs\.?|difference|explain|why|how does|how do|deep dive|walk me through|backtest|strategy|risk)\b|क्यों|कैसे|तुलना|কেন|কিভাবে|তুলনা/i;

function detectLanguage(query: string, clientLang?: Language): Language {
  if (/[\u0900-\u097F]/.test(query)) return 'hi';
  if (/[\u0980-\u09FF]/.test(query)) return 'bn';
  if (clientLang === 'hi' || clientLang === 'bn' || clientLang === 'en') return clientLang;
  return 'en';
}

function extractCoins(query: string): string[] {
  const found: string[] = [];
  for (const [alias, id] of COIN_ALIASES) {
    const pattern = new RegExp(`(?:^|[^a-z0-9])${alias}(?:[^a-z0-9]|$)`, 'i');
    if (pattern.test(query) && !found.includes(id)) found.push(id);
  }
  return found;
}

function detectIntents(query: string, defaultPrice: boolean): Intent[] {
  const intents: Intent[] = [];
  for (const rule of INTENT_PATTERNS) {
    if (rule.pattern.test(query) && !intents.includes(rule.intent)) intents.push(rule.intent);
  }
  if (intents.length === 0 && defaultPrice) return ['PRICE'];
  return intents;
}

/** Console router. Same simple-vs-complex split the Haiku classifier used, without an LLM call. */
export function classifyConsoleQuery(query: string, clientLang?: Language): ConsoleRoute {
  const intents = detectIntents(query, true);
  const coins = extractCoins(query);
  const complexity: Complexity =
    COMPLEX_PATTERN.test(query) || intents.length >= 2 || coins.length >= 3 ? 'complex' : 'simple';
  return {
    intents,
    coins,
    language: detectLanguage(query, clientLang),
    complexity,
  };
}

/**
 * Insider router. Cached-alert listings stay simple.
 * Anything that needs a live fetch or a comparison is complex.
 */
export function classifyInsiderQuery(query: string, clientLang?: Language): InsiderRoute {
  const listing =
    /\b(latest|recent|alerts?|what'?s new|show|large transfers?|signals?)\b|खबर|সংবাদ/i.test(query);
  const needsLive =
    COMPLEX_PATTERN.test(query) ||
    /\b(accumulat\w*|across|correlat\w*|pattern|prices?|tvl|news|staking|yield)\b|जमा|জমা/i.test(query);
  const complexity: Complexity = listing && !needsLive ? 'simple' : 'complex';
  return {
    language: detectLanguage(query, clientLang),
    complexity,
    intents: detectIntents(query, false),
    coins: extractCoins(query),
  };
}
