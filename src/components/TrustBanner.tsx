'use client';
import ChainMark from '@/components/brand/ChainMark';

import { t } from '@/lib/translations';
import type { Language } from '@/types';

interface Props {
  lang: Language;
  setLang: (l: Language) => void;
}

export default function TrustBanner({ lang, setLang }: Props) {
  const tr = t(lang);
  const langs: Language[] = ['en', 'hi', 'bn'];
  const labelFor = (l: Language) => (l === 'en' ? 'EN' : l === 'hi' ? 'हि' : 'বা');

  return (
    <div className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-[var(--border)] bg-[var(--bg-card)] px-4 py-1.5 text-xs text-[var(--text)]">
      <span className="inline-flex items-center gap-1.5 font-semibold tracking-tight">
        <ChainMark className="h-4 w-4" /> ChainPulse
      </span>
      <span className="opacity-70 hidden sm:inline">{tr.trust_banner}</span>
      <div className="flex gap-2">
        {langs.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`rounded px-2 py-0.5 text-xs transition ${
              lang === l ? 'bg-[var(--text)] text-[var(--bg)]' : 'opacity-50 hover:opacity-100'
            }`}
          >
            {labelFor(l)}
          </button>
        ))}
      </div>
    </div>
  );
}
