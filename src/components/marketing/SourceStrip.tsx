'use client';

import Reveal from '@/components/motion/Reveal';

const SOURCES = [
  { name: 'CoinGecko', role: 'prices · categories' },
  { name: 'DefiLlama', role: 'TVL · yields' },
  { name: 'Etherscan v2', role: 'EVM on-chain' },
  { name: 'Solscan', role: 'SVM on-chain' },
  { name: 'Cointelegraph', role: 'news RSS' },
  { name: 'Decrypt', role: 'news RSS' },
];

export default function SourceStrip() {
  return (
    <section
      id="sources"
      aria-labelledby="sources-title"
      className="surface-paper relative z-10 border-y border-[#e3e5da] bg-[#f2f4ea]/60"
    >
      <div className="shell flex flex-col gap-5 py-7 lg:flex-row lg:items-center lg:gap-8">
        <div className="shrink-0">
          <p id="sources-title" className="eyebrow">
            Sourced from
          </p>
          <p className="mt-1 text-[11px] text-[#5f6a78]">verified APIs · fetched server-side</p>
        </div>

        <div className="marquee flex-1" aria-label="Data sources">
          <div className="marquee__track">
            {[...SOURCES, ...SOURCES].map((s, i) => (
              <span
                key={`${s.name}-${i}`}
                className="flex items-baseline gap-2 whitespace-nowrap"
                aria-hidden={i >= SOURCES.length}
              >
                <span className="font-display text-[15px] font-medium tracking-[-0.02em] text-[#3d4a5a]">
                  {s.name}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#657082]">
                  {s.role}
                </span>
              </span>
            ))}
          </div>
        </div>

        <Reveal delay={0.1} y={8} blur={0} className="hidden shrink-0 lg:block">
          <span className="pill !border-[#dcded2] !text-[#5f6a78]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2f7a5c]" />
            Promise.allSettled
          </span>
        </Reveal>
      </div>
    </section>
  );
}
