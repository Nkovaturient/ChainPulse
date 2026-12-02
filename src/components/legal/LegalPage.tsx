import Link from 'next/link';
import type { ReactNode } from 'react';
import SiteFooter from '@/components/layout/SiteFooter';
import { Wordmark } from '@/components/brand/ChainMark';
import { LEGAL_LAST_UPDATED, LEGAL_OPERATOR } from '@/lib/legal';

interface LegalPageProps {
  title: string;
  children: ReactNode;
}

export default function LegalPage({ title, children }: LegalPageProps) {
  return (
    <div className="surface-paper relative flex min-h-screen flex-col overflow-x-clip">
      <div className="grain" aria-hidden />

      <header className="relative z-10 border-b border-[#e3e5da]">
        <div className="shell flex items-center justify-between py-5">
          <Link href="/" className="text-[#253241] transition-opacity hover:opacity-70">
            <Wordmark />
          </Link>
          <Link
            href="/"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f6a78] transition-colors hover:text-[#253241]"
          >
            ← back to site
          </Link>
        </div>
      </header>

      <main id="main" className="relative z-10 flex-1">
        <div className="shell py-14 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <p className="eyebrow">Legal · {LEGAL_OPERATOR}</p>
                <h1 className="display-xl mt-4 text-[#253241]">{title}</h1>
                <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
                  Last updated · {LEGAL_LAST_UPDATED}
                </p>
                <p className="mt-6 max-w-xs text-[12px] leading-relaxed text-[#5f6a78]">
                  ChainPulse is read-only. Nothing here constitutes financial advice, and no wallet
                  connection or custody is ever requested.
                </p>
              </div>
            </aside>

            <article className="legal-prose lg:col-span-8 lg:max-w-[46rem]">
              {children}
            </article>
          </div>
        </div>
      </main>

      <SiteFooter variant="legal" />
    </div>
  );
}
