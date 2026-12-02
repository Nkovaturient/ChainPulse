'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * Parallax — depth without jank. Transform-only, spring-smoothed,
 * disabled for reduced motion. `speed` = px of travel across the viewport.
 */
export default function Parallax({
  children,
  className,
  speed = 60,
  scaleFrom,
  fade = false,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
  scaleFrom?: number;
  fade?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  const y = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.4 });
  const scale = useTransform(scrollYProgress, [0, 1], [scaleFrom ?? 1, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.85, 1], fade ? [0, 1, 1, 0] : [1, 1, 1, 1]);

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} className={className} style={{ y, scale, opacity, willChange: 'transform' }}>
      {children}
    </motion.div>
  );
}
