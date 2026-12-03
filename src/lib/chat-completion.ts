import {
  completionTokenCap,
  inputTokenBudget,
  type ChatModelSpec,
  type ChatProvider,
  type ReasoningEffort,
} from '@/lib/chat-models';
import { fitMessagesToBudget, type TextTurn } from '@/lib/history-context';

export class ChatModelError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ChatModelError';
    this.status = status;
  }
}

const QUOTA_MESSAGE = "This model's free quota is used up for now. Try again later or pick another model.";
const MISSING_KEY_MESSAGE = 'Chat models are not configured. Set GROQ_API_KEY on the server.';

function completionsUrl(provider: ChatProvider): string {
  switch (provider) {
    case 'groq':
      return 'https://api.groq.com/openai/v1/chat/completions';
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
}

function providerKey(provider: ChatProvider): string | undefined {
  switch (provider) {
    case 'groq':
      return process.env.GROQ_API_KEY?.trim() || undefined;
    default: {
      const exhaustive: never = provider;
      return exhaustive;
    }
  }
}

/** Groq rejects `none` on GPT-OSS. Qwen accepts the full set we use. */
function effortForProvider(model: ChatModelSpec, effort: ReasoningEffort): ReasoningEffort {
  const id = model.id;
  switch (id) {
    case 'openai/gpt-oss-20b':
    case 'openai/gpt-oss-120b':
      return effort === 'none' ? 'low' : effort;
    case 'qwen/qwen3.8-27b':
      return effort;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

function readContent(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || !choices.length) return '';
  const message = (choices[0] as { message?: { content?: unknown } }).message;
  const content = message?.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part && typeof part.text === 'string') return part.text;
        return '';
      })
      .join('')
      .trim();
  }
  return '';
}

export function assertChatModelReady(): void {
  if (!process.env.GROQ_API_KEY?.trim()) {
    throw new ChatModelError(MISSING_KEY_MESSAGE, 503);
  }
}

export async function completeChat(input: {
  model: ChatModelSpec;
  system: string;
  history: TextTurn[];
  user: string;
  maxCompletionTokens: number;
  reasoningEffort: ReasoningEffort;
}): Promise<string> {
  const key = providerKey(input.model.provider);
  if (!key) throw new ChatModelError(MISSING_KEY_MESSAGE, 503);

  const maxCompletionTokens = completionTokenCap(input.model, input.maxCompletionTokens);
  const messages = fitMessagesToBudget({
    system: input.system,
    history: input.history,
    user: input.user,
    inputBudgetTokens: inputTokenBudget(input.model, maxCompletionTokens),
  });

  let res: Response;
  try {
    res = await fetch(completionsUrl(input.model.provider), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: input.model.id,
        messages,
        max_completion_tokens: maxCompletionTokens,
        reasoning_effort: effortForProvider(input.model, input.reasoningEffort),
        reasoning_format: 'hidden',
        stream: false,
      }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch (err) {
    console.error('[chat-model] request failed', err instanceof Error ? err.name : 'error');
    throw new ChatModelError('The chat model did not respond. Try again.', 502);
  }

  const raw = await res.text();
  if (res.status === 429 || /rate[_ ]limit|quota|tokens per (day|minute)|too many requests/i.test(raw)) {
    throw new ChatModelError(QUOTA_MESSAGE, 503);
  }
  if (!res.ok) {
    console.error('[chat-model] provider status', res.status);
    throw new ChatModelError('The chat model did not respond. Try again.', 502);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    throw new ChatModelError('The chat model did not respond. Try again.', 502);
  }
  return readContent(parsed);
}
