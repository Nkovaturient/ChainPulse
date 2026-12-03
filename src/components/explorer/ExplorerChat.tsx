'use client';
import ChainMark from '@/components/brand/ChainMark';

import { useEffect, useRef, useState } from 'react';
import MultilineComposer from '@/components/composer/MultilineComposer';
import MarkdownBody from '@/components/MarkdownBody';
import GlassPanel from '@/components/ui/GlassPanel';
import { usePlansModal } from '@/contexts/PlansModalContext';
import { useChatModel } from '@/hooks/useChatModel';
import type { Language } from '@/types';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  pending?: boolean;
}

interface Props {
  address: string;
  lang: Language;
}

const SUGGESTIONS = [
  'What chains is this wallet most active on?',
  'Biggest transaction in the past week',
  'Does this wallet hold any stablecoins?',
  'Is this wallet a whale?',
];

export default function ExplorerChat({ address, lang }: Props) {
  const { openPlansModal } = usePlansModal();
  const { modelId, selectModel } = useChatModel('explorer');
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const counter = useRef(0);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  useEffect(() => {
    setTurns([]);
  }, [address]);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    const id = `t-${++counter.current}`;
    const userTurn: ChatTurn = { id, role: 'user', text };
    const pendingTurn: ChatTurn = { id: `${id}-p`, role: 'assistant', text: '…', pending: true };
    setTurns((prev) => [...prev, userTurn, pendingTurn]);
    setInput('');
    setBusy(true);

    try {
      const history = turns.slice(-4).map((t) => ({ role: t.role, text: t.text }));
      const res = await fetch('/api/explorer/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address, query: text, language: lang, history, model: modelId }),
      });
      const data = (await res.json()) as { summary?: string; error?: string; resetAt?: string };
      if (res.status === 429) {
        setQuotaBlocked(true);
        setTurns((prev) => prev.filter((t) => t.id !== `${id}-p`).concat({
          id: `${id}-r`, role: 'assistant',
          text: data.error ?? "You've reached your daily message limit.",
        }));
        return;
      }
      const reply: ChatTurn = {
        id: `${id}-r`,
        role: 'assistant',
        text: res.ok ? (data.summary ?? '(empty response)') : (data.error ?? 'Request failed.'),
      };
      setTurns((prev) => prev.filter((t) => t.id !== `${id}-p`).concat(reply));
    } catch {
      setTurns((prev) =>
        prev.filter((t) => t.id !== `${id}-p`).concat({
          id: `${id}-e`, role: 'assistant', text: 'Network error. Please try again.',
        }),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassPanel className="rounded-2xl overflow-hidden flex flex-col !p-0">

      <div className="px-4 py-3 flex items-center gap-2 border-b border-[var(--glass-border)]">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#334861] text-[#f7f8f1]">
          <ChainMark className="h-3 w-3" strokeWidth={2} />
        </div>
        <span className="text-xs font-semibold" style={{ color: 'var(--text-read)' }}>Ask about this wallet</span>
        <span className="ml-auto text-[10px] font-mono" style={{ color: 'var(--text-muted-read)' }}>
          Tools: native balance · txns · transfers
        </span>
      </div>

      <div className="px-4 py-4 space-y-3 max-h-[400px] overflow-y-auto min-h-[120px]">
        {turns.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs" style={{ color: 'var(--text-muted-read)' }}>
              Try one of these:
            </p>
            <div className="flex flex-wrap gap-1.5 chip-stagger">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void send(s)}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg glass-read-inner transition-all hover:opacity-80"
                  style={{ color: 'var(--text-read)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t) =>
          t.role === 'user' ? (
            <div key={t.id} className="flex justify-end">
              <div className="max-w-[80%] px-3 py-2 rounded-xl rounded-tr-sm text-xs glass-read-inner glass-panel-glow-purple"
                style={{ color: 'var(--text-read)' }}>
                {t.text}
              </div>
            </div>
          ) : (
            <div key={t.id} className="flex justify-start">
              {t.pending ? (
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl rounded-tl-sm glass-read">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aeb8f2] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aeb8f2] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#aeb8f2] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              ) : (
                <div className="max-w-full px-3 py-2.5 rounded-xl rounded-tl-sm text-xs glass-read">
                  <MarkdownBody className="text-xs">{t.text}</MarkdownBody>
                </div>
              )}
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      {quotaBlocked ? (
        <div className="p-3 border-t border-[var(--glass-border)] flex items-center justify-between gap-2 text-xs"
          style={{ color: '#fca5a5' }}>
          <span>Daily limit reached.</span>
          <button
            onClick={() => openPlansModal('console_limit')}
            className="font-semibold px-3 py-1 rounded-lg text-white glass-cta"
          >
            Upgrade
          </button>
        </div>
      ) : (
        <div className="p-3 border-t border-[var(--glass-border)]">
          <MultilineComposer
            value={input}
            onChange={setInput}
            onSubmit={() => void send(input)}
            placeholder="Ask anything about this wallet…"
            submitLabel="Ask"
            isLoading={busy}
            rows={1}
            modelId={modelId}
            onModelChange={selectModel}
          />
        </div>
      )}
    </GlassPanel>
  );
}
