'use client';

/**
 * Reveal — the single entrance primitive for the whole site.
 * Fades + lifts + de-blurs on first view. Honours reduced motion.
 */

import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { ReactNode } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

type Tag = 'div' | 'section' | 'article' | 'li' | 'span' | 'header' | 'footer';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  /** vertical travel in px */
  y?: number;
  /** starting blur in px — the "lightweight texture" cue */
  blur?: number;
  once?: boolean;
  amount?: number;
  as?: Tag;
  style?: React.CSSProperties;
}

export default function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.75,
  y = 22,
  blur = 6,
  once = true,
  amount = 0.25,
  as = 'div',
  style,
}: RevealProps) {
  const reduce = useReducedMotion();
  const Comp = motion[as];

  if (reduce) {
    const Plain = as;
    return <Plain className={className} style={style}>{children}</Plain>;
  }

  return (
    <Comp
      className={className}
      style={style}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
}

/** Group wrapper: children animate in sequence. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
  as = 'div',
  style,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  as?: Tag;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];

  if (reduce) {
    const Plain = as;
    return <Plain className={className} style={style}>{children}</Plain>;
  }

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };

  return (
    <Comp
      className={className}
      style={style}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </Comp>
  );
}

export const revealItem: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
};
