'use client';
import ChainMark from '@/components/brand/ChainMark';

import { useEffect, useRef } from 'react';
import { useChat } from '@/contexts/ChatContext';
import MessageBubble from '@/components/MessageBubble';
import SkeletonCard from '@/components/SkeletonCard';
import type { Language } from '@/types';

interface ChatThreadProps {
  lang: Language;
  onHintClick?: (hint: string) => void;
}

const HINTS = [
  'BTC & ETH prices today',
  'Top staking yields',
  'Whale activity now',
  'Latest crypto news',
];

export default function ChatThread({ lang, onHintClick }: ChatThreadProps) {
  const { messages, messagesLoading } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messagesLoading) {
    return (
      <div className="space-y-4 py-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="relative z-[2] flex w-full max-w-[min(26rem,72vw)] flex-col items-center text-center">
        <ChainMark className="mb-4 h-9 w-9 animate-fade-up text-[var(--text)] opacity-40" />
        <h3 className="mb-2 text-lg font-semibold tracking-tight animate-fade-up delay-100 sm:text-xl" style={{ color: 'var(--text)' }}>
          Ask anything about crypto
        </h3>
        <p className="max-w-sm text-[15px] leading-relaxed animate-fade-up delay-200" style={{ color: 'var(--text-muted)' }}>
          Prices, whale moves, DeFi TVL, staking yields, or news — in English, Hindi, or Bengali.
        </p>
        <div className="mt-7 grid w-full grid-cols-2 gap-3 chip-stagger">
          {HINTS.map((hint) => (
            <button
              key={hint}
              type="button"
              onClick={() => onHintClick?.(hint)}
              className="rounded-2xl px-4 py-3 text-center text-[15px] font-medium leading-snug transition-all glass-panel hover:scale-[1.02]"
              style={{ color: 'var(--text)' }}
            >
              {hint}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-4 relative z-[2]">
      {messages.map((msg) => (
        <MessageBubble key={msg.id} message={msg} lang={lang} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
