import type { Language, QueryResponse } from '@/types';
import { buildSummarizerSystem, languageName } from '@/lib/agent-prompts';
import { compactForModel } from '@/lib/compact-payload';
import { ChatModelError, completeChat } from '@/lib/chat-completion';
import type { ChatModelSpec, ReasoningEffort } from '@/lib/chat-models';

export interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

/** Light cleanup — strip headers (they don't render well in chat bubbles)
 *  but preserve bullets/bold/paragraphs which ReactMarkdown handles cleanly. */
function normalizeMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function generateSummary(
  data: Partial<QueryResponse>,
  language: Language,
  query: string,
  history: HistoryTurn[] = [],
  options: {
    model: ChatModelSpec;
    maxCompletionTokens: number;
    reasoningEffort: ReasoningEffort;
  },
): Promise<string> {
  const fallback = language === 'hi'
    ? 'सारांश उपलब्ध नहीं है। कृपया डेटा कार्ड देखें।'
    : language === 'bn'
      ? 'সারাংশ উপলব্ধ নয়। অনুগ্রহ করে ডেটা কার্ড দেখুন।'
      : 'Summary unavailable. Please review the data cards below.';
  try {
    const compactData = compactForModel(data);
    const text = await completeChat({
      model: options.model,
      system: buildSummarizerSystem(languageName(language)),
      history,
      user: `User asked: '${query}'.\n\nFetched data (live — cite these numbers, do not invent others):\n${JSON.stringify(compactData)}`,
      maxCompletionTokens: options.maxCompletionTokens,
      reasoningEffort: options.reasoningEffort,
    });
    return text ? normalizeMarkdown(text) : fallback;
  } catch (err) {
    if (err instanceof ChatModelError) throw err;
    return fallback;
  }
}
