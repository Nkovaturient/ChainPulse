'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { BG_PLACEHOLDERS, LOGO_DIMENSIONS } from '@/lib/bg-placeholders';

/* ─── Timeline (ms) ──────────────────────────────────────────────────────────
   0.00  ink field, faint grid
   0.10  logo mask-reveals upward, de-blurring
   0.75  wordmark letters slide up from behind their line
   1.35  serif tagline lifts + tracks out
   1.90  progress hairline completes
   2.55  overlay wipes up, page underneath is already composed
   ─────────────────────────────────────────────────────────────────────────── */

const EASE = [0.16, 1, 0.3, 1] as const;
const TOTAL_MS = 3300;
const REDUCED_MS = 1300;
const EXIT_AT = 2.55;

const WORDMARK = 'ChainPulse'.split('');

interface Props {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: Props) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.body.dataset.scrollLock = 'true';
    return () => {
      document.body.style.overflow = '';
      delete document.body.dataset.scrollLock;
    };
  }, []);

  useEffect(() => {
    const ms = reduceMotion ? REDUCED_MS : TOTAL_MS;
    const timer = setTimeout(onComplete, ms);
    return () => clearTimeout(timer);
  }, [onComplete, reduceMotion]);

  const exitDelay = reduceMotion ? 0.85 : EXIT_AT;
  const exitDuration = reduceMotion ? 0.3 : (TOTAL_MS - EXIT_AT * 1000) / 1000;

  return (
    <motion.div
      className="splash-shell fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden px-6"
      aria-label="ChainPulse intro"
      role="status"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ delay: exitDelay, duration: exitDuration, ease: [0.76, 0, 0.24, 1] }}
    >
      {/* Faint instrument grid + anchor glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, #000 10%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 60% 50% at 50% 50%, #000 10%, transparent 75%)',
        }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[62vmin] w-[62vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(174,184,242,0.16) 0%, rgba(220,224,251,0.06) 42%, transparent 70%)',
        }}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: reduceMotion ? 0.7 : 1, scale: 1 }}
        transition={{ duration: 1.5, ease: EASE }}
      />
      <div className="grain grain--ink" aria-hidden />

      <div className="relative flex flex-col items-center text-center">
        {/* Logo — mask reveal + settle */}
        <motion.div
          className="splash-logo-glow relative mb-7 overflow-hidden"
          initial={
            reduceMotion
              ? { opacity: 1 }
              : { opacity: 0, y: 26, scale: 0.94, filter: 'blur(10px)', clipPath: 'inset(14% 12% 42% 12%)' }
          }
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: reduceMotion ? 0 : 1.15, delay: reduceMotion ? 0 : 0.1, ease: EASE }}
        >
          <Image
            src="/cp-logo.webp"
            alt="ChainPulse"
            width={LOGO_DIMENSIONS.width}
            height={LOGO_DIMENSIONS.height}
            priority
            placeholder="blur"
            blurDataURL={BG_PLACEHOLDERS.logo}
            className="h-auto w-[min(66vw,300px)] sm:w-[min(52vw,360px)]"
          />
        </motion.div>

        {/* Wordmark — per-letter slide behind a mask */}
        <h1
          className="font-display flex text-[clamp(1.9rem,5.4vw,2.9rem)] font-semibold leading-none tracking-[-0.035em] text-[#f2f3ee]"
          aria-label="ChainPulse"
        >
          {WORDMARK.map((letter, i) => (
            <span key={`${letter}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]">
              <motion.span
                className="inline-block will-change-transform"
                initial={reduceMotion ? { y: 0 } : { y: '110%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.78,
                  delay: reduceMotion ? 0 : 0.62 + i * 0.045,
                  ease: EASE,
                }}
              >
                {letter}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Serif tagline — tracks out as it lands */}
        <motion.p
          className="mt-4 max-w-xs text-[#a8aeba] sm:max-w-md"
          style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10, letterSpacing: '0.02em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.005em' }}
          transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 1.3, ease: EASE }}
        >
          <span className="text-[1.0625rem] sm:text-lg">Simplifying blockchain data for every trader</span>
        </motion.p>

        {/* Load hairline */}
        <div className="mt-9 h-px w-36 overflow-hidden bg-white/10 sm:w-48">
          <motion.div
            className="h-full w-full origin-left bg-[#dce0fb]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: reduceMotion ? 0.6 : 1.9,
              delay: reduceMotion ? 0.05 : 0.25,
              ease: [0.4, 0, 0.2, 1],
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
