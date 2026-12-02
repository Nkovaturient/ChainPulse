'use client';

import { ArrowRight, Mic } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

/* Four small "instrument" panels for the pipeline stepper.
   All pure CSS/SVG — no images, no charts library. */

export function AskVisual() {
  return (
    <div className="flex h-full flex-col justify-between gap-5">
      <div>
        <p className="eyebrow">Input</p>
        <div className="mt-3 rounded-xl border border-[#e3e5da] bg-[#f7f8f1] px-4 py-3.5">
          <p className="text-[13px] leading-relaxed text-[#253241]">
            governance proposals worth watching this week?
            <motion.span
              aria-hidden
              className="ml-0.5 inline-block h-[14px] w-[1.5px] translate-y-[2px] bg-[#334861]"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
            />
          </p>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex gap-1.5">
              {['EN', 'हिं', 'বাং'].map((l, i) => (
                <span
                  key={l}
                  className={`rounded-full border px-2 py-0.5 text-[10px] ${
                    i === 0 ? 'border-[#253241] bg-[#253241] text-[#f7f8f1]' : 'border-[#e3e5da] text-[#5f6a78]'
                  }`}
                >
                  {l}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[#5f6a78]">
              <Mic className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#253241] text-[#f7f8f1]">
                <ArrowRight className="h-3 w-3" strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      </div>
      <ul className="grid gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5f6a78]">
        <li className="flex justify-between border-t border-[#eceee3] pt-2">
          <span>max length</span> <span className="num text-[#5d6878]">500 chars</span>
        </li>
        <li className="flex justify-between border-t border-[#eceee3] pt-2">
          <span>language</span> <span className="text-[#5d6878]">auto-detected</span>
        </li>
      </ul>
    </div>
  );
}

export function RouteVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        <p className="eyebrow">Router</p>
        <div className="mt-3 flex items-center gap-2">
          <span className="rounded-md border border-[#e3e5da] bg-[#f7f8f1] px-2 py-1 font-mono text-[10px] text-[#5d6878]">
            query
          </span>
          <span className="h-px flex-1 bg-[#dcded2]" />
          <span className="rounded-md bg-[#253241] px-2.5 py-1 font-mono text-[10px] text-[#f7f8f1]">
            haiku · intent
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <motion.div
          className="rounded-xl border border-[#cdd4e8] bg-[#eef0fa] p-3"
          animate={reduce ? undefined : { opacity: [0.82, 1, 0.82] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#5b6a92]">simple · ~80%</p>
          <p className="mt-1.5 text-[12px] font-medium leading-snug text-[#253241]">
            parallel fetch, no LLM in the loop
          </p>
          <p className="mt-2 font-mono text-[10px] text-[#7b87a8]">haiku synthesizes</p>
        </motion.div>
        <div className="rounded-xl border border-[#e3d6c8] bg-[#f8efe7] p-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8a6d52]">complex · ~20%</p>
          <p className="mt-1.5 text-[12px] font-medium leading-snug text-[#253241]">
            sonnet tool loop, ≤3 turns
          </p>
          <p className="mt-2 font-mono text-[10px] text-[#a08468]">tools choose fetches</p>
        </div>
      </div>

      <p className="border-t border-[#eceee3] pt-3 font-mono text-[10px] leading-relaxed text-[#5f6a78]">
        {`{ intents, coins, language, complexity }`}
      </p>
    </div>
  );
}

const FETCHES = [
  { src: 'CoinGecko', detail: 'prices · 24h · categories', ms: 210 },
  { src: 'DefiLlama', detail: 'tvl · yields', ms: 340 },
  { src: 'Etherscan v2', detail: 'large transfers', ms: 480 },
  { src: 'RSS', detail: 'cointelegraph · decrypt', ms: 160 },
];

export function FetchVisual() {
  return (
    <div className="flex h-full flex-col">
      <p className="eyebrow">Server-side fetches</p>
      <ul className="mt-3 divide-y divide-[#eceee3] border-y border-[#eceee3]">
        {FETCHES.map((f, i) => (
          <motion.li
            key={f.src}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-3 py-2.5"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.08 * i, duration: 0.4 }}
          >
            <div className="min-w-0">
              <p className="truncate text-[12px] font-medium text-[#253241]">{f.src}</p>
              <p className="truncate font-mono text-[10px] text-[#657082]">{f.detail}</p>
            </div>
            <div className="h-1 w-14 overflow-hidden rounded-full bg-[#eceee3]">
              <motion.div
                className="h-full rounded-full bg-[#9aa6c4]"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (f.ms / 480) * 100)}%` }}
                transition={{ delay: 0.12 + i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
            <span className="num font-mono text-[10px] text-[#2f7a5c]">200</span>
          </motion.li>
        ))}
      </ul>
      <p className="mt-3 font-mono text-[10px] text-[#5f6a78]">
        failed fetch ≠ retry loop · Promise.allSettled
      </p>
    </div>
  );
}

export function AnswerVisual() {
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div>
        <div className="flex items-baseline justify-between">
          <p className="eyebrow">Answer</p>
          <span className="font-mono text-[10px] text-[#657082]">2 turns · 3 sources</span>
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-[#253241]">
          Three proposal windows open this week. The highest-conviction is{' '}
          <strong className="font-semibold">quorum-sensitive</strong>: turnout is already at{' '}
          <span className="num font-semibold">71%</span> of the threshold.
        </p>
        <p className="mt-2 text-[12px] leading-relaxed text-[#5f6a78]">
          Two others are routine parameter changes with no liquidity effect.
        </p>
      </div>
      <div>
        <div className="flex flex-wrap gap-1.5">
          {['DefiLlama', 'CoinGecko', 'RSS'].map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1 rounded-md border border-[#e3e5da] bg-[#f7f8f1] px-2 py-0.5 font-mono text-[10px] text-[#5f6a78]"
            >
              <span className="h-1 w-1 rounded-full bg-[#2f7a5c]" />
              {s}
            </span>
          ))}
        </div>
        <p className="mt-3 border-t border-[#eceee3] pt-3 font-mono text-[10px] text-[#657082]">
          ⚠ informational only · not financial advice
        </p>
      </div>
    </div>
  );
}
