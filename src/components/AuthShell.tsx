'use client';

import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import SiteFooter from '@/components/layout/SiteFooter';
import { Wordmark } from '@/components/brand/ChainMark';
import Reveal from '@/components/motion/Reveal';

interface Props {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const POINTS = [
  { title: 'Read-only, always', copy: 'No wallet connection, no signing, no custody of anything.' },
  { title: 'Sourced answers', copy: 'Every number carries the feed it came from and its window.' },
  { title: 'Free to start', copy: 'No card and no subscription — upgrade only if you want more.' },
];

export default function AuthShell({ children, title, subtitle }: Props) {
  return (
    <div className="surface-paper relative flex min-h-screen flex-col overflow-x-clip">
      <div className="grain" aria-hidden />

      <header className="relative z-10">
        <div className="shell flex items-center justify-between py-5">
          <Link href="/" className="text-[#253241] transition-opacity hover:opacity-70" aria-label="ChainPulse home">
            <Wordmark />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#5d6878] transition-colors hover:bg-[#253241]/5 hover:text-[#253241]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            Back to site
          </Link>
        </div>
      </header>

      <main id="main" className="relative z-10 flex flex-1 items-stretch">
        <div className="shell grid w-full grid-cols-1 gap-10 pb-14 pt-4 lg:grid-cols-12 lg:gap-14 lg:pt-8">
          {/* Editorial aside */}
          <aside className="auth-aside relative hidden overflow-hidden rounded-[20px] border border-[#e3e5da] p-9 lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
            <div className="paper-grid" aria-hidden />
            <div className="relative">
              <p className="eyebrow">Agentic crypto intelligence</p>
              <h2 className="display-xl mt-5 text-[#253241]">
                One surface for the
                <span className="block font-serif-display font-normal italic text-[#334861]">
                  whole chain.
                </span>
              </h2>
              <p className="lede mt-5 max-w-sm">
                Prices, whale moves, TVL, yields and sourced news — answered in the language you
                asked, with citations.
              </p>
            </div>

            <Reveal delay={0.1} y={14} blur={4}>
              <ul className="relative mt-8 space-y-4 border-t border-[#dcded2] pt-6">
                {POINTS.map((p) => (
                  <li key={p.title} className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#334861]" strokeWidth={1.6} />
                    <div>
                      <p className="text-[13px] font-semibold tracking-[-0.01em] text-[#253241]">{p.title}</p>
                      <p className="mt-0.5 text-[12px] leading-relaxed text-[#5f6a78]">{p.copy}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="relative mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5c6675]">
                EN · हिं · বাং
              </p>
            </Reveal>
          </aside>

          {/* Form */}
          <div className="flex items-center justify-center lg:col-span-7">
            <div className="w-full max-w-[26rem]">
              <Reveal y={16} blur={5}>
                <div className="mb-7">
                  <h1 className="display-lg text-[#253241]">{title}</h1>
                  <p className="mt-1.5 text-[13px] text-[#5f6a78]">{subtitle}</p>
                </div>
                <div className="rounded-[18px] border border-[#e3e5da] bg-[#fdfdf8] p-6 shadow-[0_1px_0_rgba(255,255,255,.9)_inset,0_20px_50px_-36px_rgba(37,50,65,.4)] sm:p-7">
                  {children}
                </div>
                <p className="mt-5 text-center text-[11px] leading-relaxed text-[#657082]">
                  By continuing you agree to the{' '}
                  <Link href="/terms" className="underline underline-offset-2 hover:text-[#253241]">
                    terms
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="underline underline-offset-2 hover:text-[#253241]">
                    privacy policy
                  </Link>
                  .
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter variant="landing" />
    </div>
  );
}
