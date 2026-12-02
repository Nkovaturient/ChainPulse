'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import SplitText from '@/components/motion/SplitText';
import Reveal from '@/components/motion/Reveal';
import Parallax from '@/components/motion/Parallax';
import Magnetic from '@/components/motion/Magnetic';
import ProductWindow from '@/components/marketing/ProductWindow';
import { useAuth } from '@/contexts/AuthContext';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';

const META = ['Read-only', 'No wallet connection', 'No upfront subscription'];

export default function Hero() {
  const router = useRouter();
  const { user } = useAuth();
  const { scrollTo } = useSmoothScroll();
  const reduce = useReducedMotion();

  return (
    <section className="surface-paper relative isolate overflow-hidden" aria-labelledby="hero-title">
      <div className="cloud-field" aria-hidden>
        <div className="cloud cloud-a" />
        <div className="cloud cloud-b" />
        <div className="cloud cloud-c" />
      </div>
      <div className="paper-grid" aria-hidden />

      {/* Faint signal orbit — the only "illustration"; 1px lines, no glow */}
      <motion.svg
        aria-hidden
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-32 top-[-8%] hidden h-[640px] w-[640px] text-[#253241] lg:block"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 0.13, scale: 1 }}
        transition={{ duration: 1.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'center' }}
      >
        <circle cx="300" cy="300" r="140" fill="none" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="300" cy="300" r="220" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 8" />
        <circle cx="300" cy="300" r="290" fill="none" stroke="currentColor" strokeWidth="0.7" />
        <path d="M300 10 L300 590 M10 300 L590 300" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1 10" />
        {[
          [300, 90],
          [452, 214],
          [410, 462],
          [168, 402],
          [160, 176],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i === 0 ? 3.2 : 2.4} fill="currentColor" />
        ))}
      </motion.svg>

      <div className="shell relative z-10 pb-10 pt-14 sm:pt-16 lg:pb-16 lg:pt-20">
        {/* Eyebrow */}
        <motion.div
          className="flex flex-wrap items-center gap-x-3 gap-y-2"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="pill">
            <span className="pill-dot" />
            Live · read-only
          </span>
          <span className="eyebrow">Agentic crypto intelligence · EN · हिं · বাং</span>
        </motion.div>

        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          {/* Headline */}
          <div className="lg:col-span-7">
            <h1 id="hero-title" className="display-hero text-[#253241]">
              <SplitText text="Crypto intel," immediate delay={0.16} stagger={0.06} />
              <span className="mt-1 block font-serif-display font-normal italic tracking-[-0.02em] text-[#334861]">
                <SplitText text="one query away." immediate delay={0.36} stagger={0.055} />
              </span>
            </h1>
          </div>

          {/* Copy + actions */}
          <div className="lg:col-span-5 lg:pb-2">
            <Reveal delay={0.45} y={14} blur={4}>
              <p className="lede max-w-md text-[#5d6878]">
                ChainPulse reads prices, whale moves, DeFi TVL, staking yields and sourced news
                server-side — then answers in the language you asked, with the numbers and where
                they came from.
              </p>
            </Reveal>

            <Reveal delay={0.55} y={14} blur={4}>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => router.push(user ? '/dashboard' : '/app')}
                    className="btn btn-primary group"
                  >
                    {user ? 'Open dashboard' : 'Open the console'}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                      strokeWidth={1.8}
                    />
                  </button>
                </Magnetic>

                <button
                  type="button"
                  onClick={() => scrollTo('#how', { offset: -80 })}
                  className="btn btn-ghost"
                >
                  See how it works
                </button>
              </div>
            </Reveal>

            <Reveal delay={0.65} y={10} blur={3}>
              <ul className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#5f6a78]">
                {META.map((m) => (
                  <li key={m} className="flex items-center gap-1.5">
                    <span aria-hidden className="h-px w-3 bg-[#c9ccbf]" />
                    {m}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Live product window */}
      <div className="shell relative z-10 pb-14 sm:pb-16 lg:pb-24">
        <Parallax speed={reduce ? 0 : 16}>
          <Reveal delay={0.25} y={30} blur={8} amount={0.1}>
            <ProductWindow />
          </Reveal>
        </Parallax>

        <Reveal delay={0.4} y={12} blur={0} amount={0.6}>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f6a78]">
              Live snapshot · prices refresh every 45s
            </p>
            <Link
              href="/explorer"
              className="link-draw font-mono text-[10px] uppercase tracking-[0.14em] text-[#5d6878]"
            >
              inspect any wallet
              <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
