'use client';

import Link from 'next/link';
import { ArrowUpRight, Gem, Landmark, Languages, Newspaper, TrendingUp, Waves } from 'lucide-react';
import Reveal, { RevealGroup, revealItem } from '@/components/motion/Reveal';
import SplitText from '@/components/motion/SplitText';
import { motion } from 'motion/react';

const STREAMS = [
  {
    icon: TrendingUp,
    title: 'Live prices',
    copy: 'Spot price, 24h change and a sampled sparkline per asset — priced by CoinGecko, cached 30s at the edge.',
    source: 'CoinGecko',
  },
  {
    icon: Waves,
    title: 'Whale moves',
    copy: 'Large transfers surfaced with direction and size, so a rotation reads differently from a real outflow.',
    source: 'Etherscan v2 · Solscan',
  },
  {
    icon: Landmark,
    title: 'DeFi TVL',
    copy: 'Protocol-level locked value and the week’s delta, ranked without the dashboard maze.',
    source: 'DefiLlama',
  },
  {
    icon: Gem,
    title: 'Staking yields',
    copy: 'Pool APYs filtered for liquidity and impermanent-loss risk rather than the headline number.',
    source: 'DefiLlama yields',
  },
  {
    icon: Newspaper,
    title: 'News, deduped',
    copy: 'Headlines from two desks, compacted so the same story does not arrive four ways.',
    source: 'Cointelegraph · Decrypt RSS',
  },
  {
    icon: Languages,
    title: 'Three languages',
    copy: 'Ask in English, Hindi or Bengali — the answer comes back in the language you used.',
    source: 'auto-detected',
  },
];

const SAMPLES = [
  { q: 'BTC and ETH prices right now', label: 'BTC & ETH prices' },
  { q: 'unusual large ETH transactions today', label: 'Unusual large ETH flows' },
  { q: 'top DeFi protocols by TVL this week', label: 'Top DeFi TVL' },
  { q: 'best staking yields with low impermanent loss', label: 'Best staking yields' },
  { q: 'governance proposals worth watching this week', label: 'Governance to watch' },
  { q: 'सोलाना में आज क्या हुआ?', label: 'सोलाना · हिंदी' },
];

export default function Capabilities() {
  return (
    <section className="surface-paper relative z-10 section-tight" aria-labelledby="capabilities-title">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">What it knows</p>
            <h2 id="capabilities-title" className="display-xl mt-4 max-w-xl text-[#253241]">
              <SplitText text="Six live streams," stagger={0.05} />
              <span className="block font-serif-display font-normal italic text-[#334861]">
                <SplitText text="one surface." stagger={0.055} />
              </span>
            </h2>
          </div>
          <Reveal delay={0.1} y={10} blur={0}>
            <p className="max-w-xs text-[13px] leading-relaxed text-[#5f6a78]">
              Each stream keeps its own cadence. The console composes them only when your question
              needs them.
            </p>
          </Reveal>
        </div>

        <RevealGroup
          className="mt-10 grid grid-cols-1 border-l border-t border-[#e3e5da] sm:grid-cols-2 lg:grid-cols-3"
          stagger={0.06}
        >
          {STREAMS.map((s) => {
            const Icon = s.icon;
            return (
              <motion.article
                key={s.title}
                variants={revealItem}
                className="group border-b border-r border-[#e3e5da] p-6 transition-colors hover:bg-[#f2f4ea]/70 sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <Icon
                    className="h-[18px] w-[18px] text-[#334861] transition-transform duration-300 group-hover:-translate-y-0.5"
                    strokeWidth={1.5}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
                    {s.source}
                  </span>
                </div>
                <h3 className="mt-5 display-md text-[#253241]">{s.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5f6a78]">{s.copy}</p>
              </motion.article>
            );
          })}
        </RevealGroup>

        {/* Sample prompts */}
        <div className="mt-12">
          <Reveal y={12} blur={0}>
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="eyebrow">Or start with one of these</p>
              <span className="font-mono text-[10px] text-[#657082]">opens the console pre-filled</span>
            </div>
          </Reveal>
          <RevealGroup className="mt-4 flex flex-wrap gap-2" stagger={0.04}>
            {SAMPLES.map((s) => (
              <motion.span key={s.q} variants={revealItem}>
                <Link
                  href={`/app?q=${encodeURIComponent(s.q)}`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-[#e3e5da] bg-[#fdfdf8] px-3.5 py-2 text-[12px] text-[#3d4a5a] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c9ccbf] hover:text-[#253241]"
                >
                  {s.label}
                  <ArrowUpRight
                    className="h-3 w-3 text-[#657082] transition-transform duration-300 group-hover:-translate-y-px group-hover:translate-x-px"
                    strokeWidth={2}
                  />
                </Link>
              </motion.span>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
