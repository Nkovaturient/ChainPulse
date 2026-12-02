'use client';

import { ArrowUp, ArrowUpRight, Mic, RefreshCw } from 'lucide-react';
import { AnimatedNumber } from '@/components/motion/AnimatedNumber';
import Sparkline from '@/components/charts/Sparkline';
import { priceDecimals, useLivePrices } from '@/hooks/useLivePrices';

/**
 * The hero's product window — a real, live-data inset.
 * This is the "screenshot" that never goes stale.
 */
export default function ProductWindow() {
  const { prices, loading, lastUpdated, refresh } = useLivePrices();

  return (
    <div className="relative">
      {/* Soft elevation glow instead of a heavy drop shadow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-4 -bottom-6 top-8 rounded-[28px] opacity-70 blur-2xl"
        style={{
          background:
            'linear-gradient(120deg, rgba(220,224,251,.9), rgba(243,221,208,.7) 45%, rgba(220,239,228,.85))',
        }}
      />

      <div className="relative overflow-hidden rounded-[18px] border border-[#dcded2] bg-[#fdfdf8] shadow-[0_1px_0_rgba(255,255,255,.9)_inset,0_24px_60px_-32px_rgba(37,50,65,.35)]">
        {/* Chrome */}
        <div className="flex items-center justify-between gap-4 border-b border-[#e6e8dd] px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-[#d6d9cc]" />
            <span className="h-2 w-2 rounded-full bg-[#d6d9cc]" />
            <span className="h-2 w-2 rounded-full bg-[#d6d9cc]" />
          </div>
          <div className="flex min-w-0 items-center gap-2 font-mono text-[10px] text-[#5f6a78]">
            <span className="truncate">chain-pulse.tech / app</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="pill !border-[#dcded2] !px-2 !py-0.5 !text-[10px]">
              <span className="pill-dot" />
              live
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#e6e8dd] lg:grid-cols-[1.05fr_1.55fr_0.95fr] lg:divide-x lg:divide-y-0">
          {/* ── Ask ── */}
          <div className="p-5 sm:p-6">
            <p className="eyebrow">Ask</p>
            <p
              className="mt-3 font-serif-display text-[1.35rem] leading-[1.32] tracking-[-0.01em] text-[#253241] sm:text-[1.45rem]"
            >
              Where did Solana&rsquo;s on-chain volume move today?
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              {['EN', 'हिं', 'বাং'].map((l, i) => (
                <span
                  key={l}
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                    i === 0
                      ? 'border-[#253241] bg-[#253241] text-[#f7f8f1]'
                      : 'border-[#e3e5da] text-[#5f6a78]'
                  }`}
                >
                  {l}
                </span>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#e3e5da] bg-[#f7f8f1] px-3 py-2.5">
              <span className="flex-1 truncate text-[12px] text-[#5f6a78]">Ask anything on-chain…</span>
              <Mic className="h-3.5 w-3.5 text-[#657082]" strokeWidth={1.6} />
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#253241] text-[#f7f8f1]">
                <ArrowUp className="h-3 w-3" strokeWidth={2} />
              </span>
            </div>
          </div>

          {/* ── Answer ── */}
          <div className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">Answer</p>
              <span className="font-mono text-[10px] text-[#657082]">3 sources · 2.4s</span>
            </div>
            <div className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-[#5d6878]">
              <p>
                Solana volume is concentrated in <strong className="font-semibold text-[#253241]">DEX
                activity</strong>, not bridges: <span className="num font-medium text-[#253241]">$1.42B</span>{' '}
                settled in 24h, up <span className="font-medium text-[#2f7a5c]">+18.4%</span>.
              </p>
              <p>
                The largest single pool move came from a stablecoin pair, consistent with rotation
                rather than new inflow.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {['CoinGecko', 'Solscan', 'DefiLlama'].map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 rounded-md border border-[#e3e5da] bg-[#f7f8f1] px-2 py-0.5 font-mono text-[10px] text-[#5f6a78]"
                >
                  <span className="h-1 w-1 rounded-full bg-[#2f7a5c]" />
                  {s}
                </span>
              ))}
            </div>
            <p className="mt-3 font-mono text-[10px] text-[#657082]">
              read-only · not financial advice
            </p>
          </div>

          {/* ── Live ── */}
          <div className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow">Live</p>
              <button
                type="button"
                onClick={() => void refresh()}
                className="flex items-center gap-1 font-mono text-[10px] text-[#5f6a78] transition-colors hover:text-[#253241]"
                aria-label="Refresh prices"
              >
                <RefreshCw className={`h-2.5 w-2.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2} />
                {lastUpdated ? '45s' : '—'}
              </button>
            </div>

            <ul className="mt-3 divide-y divide-[#eceee3]">
              {loading && !prices
                ? [0, 1, 2].map((i) => (
                    <li key={i} className="flex items-center justify-between py-2.5">
                      <div className="h-2.5 w-10 animate-pulse rounded bg-[#e3e5da]" />
                      <div className="h-2.5 w-16 animate-pulse rounded bg-[#e3e5da]" />
                    </li>
                  ))
                : (prices ?? []).slice(0, 3).map((p) => {
                    const up = p.usd_24h_change >= 0;
                    return (
                      <li key={p.id} className="flex items-center justify-between gap-2 py-2.5">
                        <span className="w-9 font-mono text-[10px] font-semibold tracking-wider text-[#5d6878]">
                          {p.symbol.toUpperCase()}
                        </span>
                        <Sparkline data={p.sparkline ?? []} up={up} width={54} height={16} />
                        <span className="flex flex-1 flex-col items-end">
                          <AnimatedNumber
                            value={p.usd}
                            prefix="$"
                            decimals={priceDecimals(p.usd)}
                            className="num text-[12px] font-semibold text-[#253241]"
                          />
                          <span
                            className={`num text-[10px] font-medium ${up ? 'text-[#2f7a5c]' : 'text-[#a8453a]'}`}
                          >
                            {up ? '+' : ''}
                            {p.usd_24h_change.toFixed(2)}%
                          </span>
                        </span>
                      </li>
                    );
                  })}
            </ul>

            <a
              href="/explorer"
              className="mt-3 inline-flex items-center gap-1 font-mono text-[10px] text-[#5f6a78] transition-colors hover:text-[#253241]"
            >
              open explorer <ArrowUpRight className="h-2.5 w-2.5" strokeWidth={2} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
