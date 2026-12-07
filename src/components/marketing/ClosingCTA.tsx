'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';
import SplitText from '@/components/motion/SplitText';
import Magnetic from '@/components/motion/Magnetic';
import { useAuth } from '@/contexts/AuthContext';

export default function ClosingCTA() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <section className="surface-ink relative isolate overflow-hidden" aria-labelledby="cta-title">
      <div className="grain grain--ink" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[880px] -translate-x-1/2 -translate-y-1/2 opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(174,184,242,.55), rgba(243,221,208,.25) 45%, transparent 70%)',
        }}
      />

      <div className="shell relative z-10 py-20 text-center sm:py-24">
        <Reveal y={12} blur={0}>
          <p className="eyebrow !text-[#a3a6ae]">Start here</p>
        </Reveal>

        <h2 id="cta-title" className="display-hero mx-auto mt-5 max-w-3xl !text-[clamp(2.1rem,5.2vw,4rem)] text-[#eceee6]">
          <SplitText text="One question is enough" stagger={0.05} />
          <span className="block font-serif-display font-normal italic text-[#dce0fb]">
            {/* <SplitText text="to prove it." stagger={0.05} /> */}
          </span>
        </h2>

        <Reveal delay={0.15} y={12} blur={3}>
          <p className="mx-auto mt-5 max-w-md text-[14px] leading-relaxed text-[#a3a6ae]">
            No card, no wallet, no onboarding tour. Ask something you actually care about and read
            the sources.
          </p>
        </Reveal>

        <Reveal delay={0.22} y={12} blur={0}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <Magnetic>
              <button
                type="button"
                onClick={() => router.push(user ? '/dashboard' : '/app')}
                className="btn btn-paper group"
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
              onClick={() => router.push('/explorer')}
              className="btn border border-white/20 text-[#d6d7d0] hover:border-white/40 hover:text-white"
            >
              Inspect a wallet
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>
        </Reveal>

        <Reveal delay={0.3} y={10} blur={0}>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7f8189]">
            <li>Read-only</li>
            <li aria-hidden>·</li>
            <li>No subscription</li>
            <li aria-hidden>·</li>
            <li>Sources on every answer</li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
