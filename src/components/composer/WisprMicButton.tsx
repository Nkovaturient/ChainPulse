'use client';

import { useWisprDictation } from '@/hooks/useWisprDictation';
import { Mic } from 'lucide-react';

interface Props {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function WisprMicButton({ value, onChange, disabled = false }: Props) {
  const handleTranscript = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onChange(value ? `${value.trimEnd()} ${trimmed}` : trimmed);
  };

  const { toggle, supported, isActive, state } = useWisprDictation({
    onTranscript: handleTranscript,
    contextText: value,
    disabled,
  });

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={disabled || state === 'processing'}
      title={isActive ? 'Stop dictation' : 'Voice input'}
      aria-label={isActive ? 'Stop dictation' : 'Voice input'}
      className="absolute right-[7.5rem] top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl transition-all hover:bg-[var(--bg-card2)] disabled:opacity-40"
      style={{
        color: isActive ? 'var(--accent3)' : 'var(--text-muted)',
        background: isActive ? 'var(--bg-card2)' : 'transparent',
      }}
    >
      <Mic size={16} className={isActive ? 'animate-pulse' : ''} />
    </button>
  );
}
