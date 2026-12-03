/**
 * Allowlist of chat models verified from Groq's docs (Dec 2026).
 * Free plan: no payment method. Same ids are pay-per-token on the Developer plan
 * (billed in arrears, no prepaid balance). Client-safe — no API keys.
 *
 * Sources: console.groq.com/docs/models, /docs/rate-limits, /docs/model/openai/gpt-oss-120b,
 * /docs/model/qwen/qwen3.8-27b, /docs/vision, /docs/tool-use/overview.
 */

export const AUTO_MODEL_ID = 'auto';

/** Free-plan combined token rate for these three chat models. */
export const GROQ_FREE_TPM = 8_000;

const GPT_OSS_20B = {
  id: 'openai/gpt-oss-20b',
  provider: 'groq',
  label: 'GPT-OSS 20B',
  hint: 'Fast · free tier · 131k context',
  contextTokens: 131_072,
  maxCompletionTokens: 65_536,
  tools: true,
  vision: false,
  onDemandInputPerMillion: 0.17,
  onDemandOutputPerMillion: 0.36,
  freeQuota: '30/min · 1,000/day · 8k tokens/min · 200k tokens/day',
  role: 'fast',
} as const;

const GPT_OSS_120B = {
  id: 'openai/gpt-oss-120b',
  provider: 'groq',
  label: 'GPT-OSS 120B',
  hint: 'Reasoning · free tier · 131k context',
  contextTokens: 131_072,
  maxCompletionTokens: 65_536,
  tools: true,
  vision: false,
  onDemandInputPerMillion: 0.33,
  onDemandOutputPerMillion: 0.71,
  freeQuota: '30/min · 1,000/day · 8k tokens/min · 200k tokens/day',
  role: 'reason',
} as const;

const QWEN_38_27B = {
  id: 'qwen/qwen3.8-27b',
  provider: 'groq',
  label: 'Qwen 3.8 27B',
  hint: 'Vision + tools · free tier · 131k context',
  contextTokens: 131_072,
  maxCompletionTokens: 16_384,
  tools: true,
  vision: true,
  onDemandInputPerMillion: 0.8,
  onDemandOutputPerMillion: 4,
  freeQuota: '30/min · 1,000/day · 8k tokens/min · 200k tokens/day',
  role: 'vision',
} as const;

export const CHAT_MODELS = [GPT_OSS_20B, GPT_OSS_120B, QWEN_38_27B] as const;

export type ChatModelSpec = (typeof CHAT_MODELS)[number];
export type ChatModelId = ChatModelSpec['id'];
export type ChatProvider = ChatModelSpec['provider'];
export type Complexity = 'simple' | 'complex';
export type ReasoningEffort = 'none' | 'low' | 'medium' | 'high';

export type ModelSurface = 'console' | 'explorer' | 'insider';

export const MODEL_MENU = [
  {
    id: AUTO_MODEL_ID,
    label: 'Auto',
    hint: 'Fast model, or a stronger one for harder questions',
  },
  ...CHAT_MODELS.map((model) => ({
    id: model.id,
    label: model.label,
    hint: model.hint,
  })),
] as const;

export type ModelMenuId = (typeof MODEL_MENU)[number]['id'];

export function isChatModelId(id: string): id is ChatModelId {
  switch (id) {
    case GPT_OSS_20B.id:
    case GPT_OSS_120B.id:
    case QWEN_38_27B.id:
      return true;
    default:
      return false;
  }
}

export function isModelMenuId(id: string): id is ModelMenuId {
  return id === AUTO_MODEL_ID || isChatModelId(id);
}

export function modelById(id: ChatModelId): ChatModelSpec {
  switch (id) {
    case 'openai/gpt-oss-20b':
      return GPT_OSS_20B;
    case 'openai/gpt-oss-120b':
      return GPT_OSS_120B;
    case 'qwen/qwen3.8-27b':
      return QWEN_38_27B;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function modelForComplexity(complexity: Complexity): ChatModelSpec {
  switch (complexity) {
    case 'simple':
      return GPT_OSS_20B;
    case 'complex':
      return GPT_OSS_120B;
    default: {
      const exhaustive: never = complexity;
      return exhaustive;
    }
  }
}

/** Named ids route to that model. Anything else, including Auto, follows complexity. */
export function resolveChatModel(requested: unknown, complexity: Complexity): ChatModelSpec {
  if (typeof requested === 'string' && isChatModelId(requested)) {
    return modelById(requested);
  }
  return modelForComplexity(complexity);
}

export function reasoningEffortFor(model: ChatModelSpec, complexity: Complexity): ReasoningEffort {
  const id = model.id;
  switch (id) {
    case 'openai/gpt-oss-20b':
      return complexity === 'complex' ? 'medium' : 'low';
    case 'openai/gpt-oss-120b':
      return 'medium';
    case 'qwen/qwen3.8-27b':
      return complexity === 'complex' ? 'low' : 'none';
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

/**
 * Completion cap we actually request.
 * GPT-OSS spends part of this budget on reasoning tokens, so the floor is 1024.
 * Still far under each model's max output, and sized so one call fits the 8k free TPM.
 */
export function completionTokenCap(model: ChatModelSpec, requested: number): number {
  const floor = reasoningCompletionFloor(model.id);
  const wanted = Math.max(requested, floor);
  return Math.min(model.maxCompletionTokens, wanted);
}

function reasoningCompletionFloor(id: ChatModelId): number {
  switch (id) {
    case 'openai/gpt-oss-20b':
    case 'openai/gpt-oss-120b':
      return 1024;
    case 'qwen/qwen3.8-27b':
      return 0;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

/** Input budget: context window minus completion, also capped by the free-plan TPM. */
export function inputTokenBudget(model: ChatModelSpec, completionTokens: number): number {
  const contextBudget = model.contextTokens - completionTokens - 512;
  const rateBudget = GROQ_FREE_TPM - completionTokens - 256;
  return Math.max(512, Math.min(contextBudget, rateBudget));
}
