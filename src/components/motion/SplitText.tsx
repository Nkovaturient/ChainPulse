'use client';

/**
 * SplitText — masked, staggered "slides up from behind the line" headline.
 * Server-safe: the DOM is identical before hydration, only transforms differ.
 * Screen readers get the whole string once via aria-label.
 */

import { motion, useReducedMotion, type Variants } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

interface SplitTextProps {
  text: string;
  className?: string;
  /** seconds before the first word moves */
  delay?: number;
  /** seconds between words */
  stagger?: number;
  duration?: number;
  /** 'word' reads better at display sizes; 'char' for short labels */
  by?: 'word' | 'char';
  /** animate on mount instead of on view (hero) */
  immediate?: boolean;
}

export default function SplitText({
  text,
  className = '',
  delay = 0.05,
  stagger = 0.055,
  duration = 0.9,
  by = 'word',
  immediate = false,
}: SplitTextProps) {
  const reduce = useReducedMotion();
  const tokens = by === 'char' ? Array.from(text) : text.split(' ');

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  const item: Variants = {
    hidden: { y: '108%', opacity: 0, rotate: 1.2 },
    show: {
      y: '0%',
      opacity: 1,
      rotate: 0,
      transition: { duration, ease: EASE },
    },
  };

  const animateProps = immediate
    ? { animate: 'show' as const }
    : { whileInView: 'show' as const, viewport: { once: true, amount: 0.4 } };

  if (reduce) {
    return <span className={className}>{text}</span>;
  }

  return (
    <motion.span
      className={className}
      aria-label={text}
      variants={container}
      initial="hidden"
      {...animateProps}
    >
      {tokens.map((token, i) => (
        <span
          key={`${token}-${i}`}
          aria-hidden
          className="inline-block overflow-hidden align-bottom"
          style={{ paddingBottom: '0.12em', marginBottom: '-0.12em' }}
        >
          <motion.span className="inline-block will-change-transform" variants={item}>
            {token}
            {by === 'word' && i < tokens.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}
