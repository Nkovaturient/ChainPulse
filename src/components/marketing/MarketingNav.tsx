'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePlansModal } from '@/contexts/PlansModalContext';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import { Wordmark } from '@/components/brand/ChainMark';

const LINKS = [
  { href: '/app', label: 'Console' },
  { href: '/explorer', label: 'Explorer' },
  { href: '/insider', label: 'Insider' },
  { href: '#how', label: 'How it works', anchor: true },
  { href: '#sources', label: 'Sources', anchor: true },
];

export default function MarketingNav() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { openPlansModal } = usePlansModal();
  const { scrollTo } = useSmoothScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.dataset.scrollLock = open ? 'true' : 'false';
    return () => { delete document.body.dataset.scrollLock; };
  }, [open]);

  const go = (href: string, anchor?: boolean) => {
    setOpen(false);
    if (anchor) scrollTo(href, { offset: -88 });
    else router.push(href);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-[background-color,border-color,backdrop-filter] duration-300 ${
          scrolled
            ? 'border-b border-[#e3e5da] bg-[#f7f8f1]/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav className="shell flex h-[68px] items-center justify-between gap-6">
          <Link
            href="/"
            className="text-[#253241] transition-opacity hover:opacity-70"
            aria-label="ChainPulse home"
          >
            <Wordmark />
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) =>
              l.anchor ? (
                <button
                  key={l.href}
                  type="button"
                  onClick={() => go(l.href, true)}
                  className="rounded-full px-3.5 py-2 text-[0.8125rem] font-medium text-[#5d6878] transition-colors hover:bg-[#253241]/5 hover:text-[#253241]"
                >
                  {l.label}
                </button>
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-[0.8125rem] font-medium text-[#5d6878] transition-colors hover:bg-[#253241]/5 hover:text-[#253241]"
                >
                  {l.label}
                </Link>
              )
            )}
          </div>

          {/* Desktop CTAs */}
          <div className="hidden items-center gap-2 lg:flex">
            {loading ? (
              <div className="flex items-center gap-2" aria-hidden>
                <div className="h-9 w-20 animate-pulse rounded-full bg-[#253241]/6" />
                <div className="h-9 w-24 animate-pulse rounded-full bg-[#253241]/8" />
              </div>
            ) : user ? (
              <>
                <button
                  type="button"
                  onClick={() => openPlansModal('manage')}
                  className="rounded-full px-3.5 py-2 text-[0.8125rem] font-medium text-[#5d6878] transition-colors hover:text-[#253241]"
                >
                  Plans
                </button>
                <Link href="/dashboard" className="btn btn-primary btn-sm">
                  Dashboard <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-3.5 py-2 text-[0.8125rem] font-medium text-[#5d6878] transition-colors hover:text-[#253241]"
                >
                  Sign in
                </Link>
                <Link href="/signup" className="btn btn-primary btn-sm">
                  Get started <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </Link>
              </>
            )}
          </div>

          {/* Mobile trigger */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3e5da] text-[#253241] lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[68px] z-40 border-b border-[#e3e5da] bg-[#f7f8f1] px-6 pb-7 pt-3 lg:hidden"
          >
            <div className="flex flex-col">
              {LINKS.map((l, i) => (
                <motion.button
                  key={l.href}
                  type="button"
                  onClick={() => go(l.href, l.anchor)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.3 }}
                  className="flex items-center justify-between border-b border-[#e3e5da] py-3.5 text-left font-display text-lg tracking-[-0.02em] text-[#253241]"
                >
                  {l.label}
                  <ArrowUpRight className="h-4 w-4 text-[#5f6a78]" strokeWidth={1.6} />
                </motion.button>
              ))}
              <div className="mt-6 flex gap-2">
                {user ? (
                  <Link href="/dashboard" className="btn btn-primary flex-1">
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="btn btn-ghost flex-1">
                      Sign in
                    </Link>
                    <Link href="/signup" className="btn btn-primary flex-1">
                      Get started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
