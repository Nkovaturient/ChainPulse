'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import SplitText from '@/components/motion/SplitText';

const VOICES = [
  {
    label: 'Due diligence',
    quote:
      '“I stopped opening twelve tabs to compare TVL, yields and price action. One question, one answer, sources attached.”',
    author: 'Console',
    meta: 'DeFi research in a single pass',
    href: '/app',
    cta: 'Ask the console',
  },
  {
    label: 'On-chain forensics',
    quote:
      '“Paste an address and the whole wallet resolves — allocation, movers, and what those transfers actually imply.”',
    author: 'Explorer',
    meta: '15 EVM chains, read-only, no connect',
    href: '/explorer',
    cta: 'Inspect a wallet',
  },
  {
    label: 'Signal, not noise',
    quote:
      '“Headlines arrive with the on-chain context beside them, so I can tell a narrative from a liquidity event.”',
    author: 'Insider',
    meta: 'Scans for unlocks, liquidity and deployer risk',
    href: '/insider',
    cta: 'See the insider',
  },
];

export default function Voices() {
  return (
    <section className="surface-paper relative z-10 section" aria-labelledby="voices-title">
      <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-4">
          <Reveal y={14} blur={4}>
            <p className="eyebrow">In practice</p>
            <h2 id="voices-title" className="display-xl mt-4 text-[#253241]">
              <SplitText text="Three ways people" stagger={0.05} />
              <span className="block font-serif-display font-normal italic text-[#334861]">
                <SplitText text="actually use it." stagger={0.05} />
              </span>
            </h2>
            <p className="lede mt-5 max-w-sm">
              Not a dashboard to babysit. A surface you ask, and trust because every claim carries
              its source and timestamp.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-8">
          <div className="border-t border-[#e3e5da]">
            {VOICES.map((v, i) => (
              <Reveal key={v.label} delay={i * 0.06} y={18} blur={4}>
                <article className="group grid grid-cols-1 gap-4 border-b border-[#e3e5da] py-8 transition-colors sm:grid-cols-[9rem_1fr] sm:gap-8">
                  <div>
                    <p className="eyebrow">{v.label}</p>
                    <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-[#657082]">
                      {v.author}
                    </p>
                  </div>
                  <div>
                    <blockquote className="serif-quote text-[#253241]">{v.quote}</blockquote>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[12px] text-[#5f6a78]">{v.meta}</p>
                      <Link
                        href={v.href}
                        className="link-draw text-[12px] font-medium text-[#334861]"
                      >
                        {v.cta}
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
