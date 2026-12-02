'use client';

import { useCallback, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { FEATURE_NAV_ITEMS, featureNavIdFromPath } from '@/lib/nav-config';

interface FeatureNavProps {
  /** Insider is Elite or invite-only. The link still opens the gate. */
  insiderLocked?: boolean;
}

export default function FeatureNav({ insiderLocked = false }: FeatureNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const activeId = featureNavIdFromPath(pathname);
  const navRef = useRef<HTMLElement>(null);

  const handleKeyDown = useCallback((e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const buttons = navRef.current?.querySelectorAll<HTMLButtonElement>('[data-nav-segment]');
    if (!buttons?.length) return;
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const next = (index + delta + buttons.length) % buttons.length;
    buttons[next]?.focus();
  }, []);

  return (
    <motion.nav
      ref={navRef}
      className="elite-feature-nav"
      role="tablist"
      aria-label="ChainPulse"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {FEATURE_NAV_ITEMS.map((item, index) => {
        const isActive = activeId === item.id;
        const locked = item.id === 'insider' && insiderLocked;
        const Icon = item.icon;
        const label = locked ? `${item.label}, Elite plan` : item.label;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            data-nav-segment
            aria-selected={isActive}
            aria-label={label}
            title={locked ? 'Elite plan' : item.label}
            tabIndex={isActive ? 0 : -1}
            onClick={() => router.push(item.href)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={[
              'elite-feature-nav__segment',
              isActive ? 'elite-feature-nav__segment--active' : '',
              item.eliteAccent ? 'elite-feature-nav__segment--gold' : '',
            ].filter(Boolean).join(' ')}
          >
            {isActive && (
              <motion.span
                layoutId="elite-nav-indicator"
                className="elite-feature-nav__indicator"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 380, damping: 32 }
                }
              />
            )}
            <Icon size={16} className="elite-feature-nav__icon" aria-hidden />
            <span className="elite-feature-nav__label">{item.shortLabel}</span>
            {locked && <Lock size={13} className="elite-feature-nav__lock" aria-hidden />}
          </button>
        );
      })}
    </motion.nav>
  );
}
