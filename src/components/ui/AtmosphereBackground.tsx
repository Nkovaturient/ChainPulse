'use client';

import { useTheme } from '@/contexts/ThemeContext';

type Variant = 'console' | 'explorer' | 'insider';

/**
 * Atmosphere — the product surfaces' texture layer.
 * Deliberately image-free: a tuned canvas + two faint radial washes + a hairline
 * grid. Loads no photography, costs one paint, and stays in the same palette as
 * the marketing pages.
 */
export default function AtmosphereBackground({ variant }: { variant: Variant }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const wash = dark
    ? variant === 'insider'
      ? 'radial-gradient(ellipse 70% 55% at 12% -8%, rgba(232,217,181,.10), transparent 62%), radial-gradient(ellipse 55% 45% at 92% 102%, rgba(232,217,181,.05), transparent 60%)'
      : 'radial-gradient(ellipse 70% 55% at 12% -8%, rgba(174,184,242,.10), transparent 62%), radial-gradient(ellipse 55% 45% at 92% 102%, rgba(159,216,200,.05), transparent 60%)'
    : 'radial-gradient(ellipse 70% 55% at 12% -8%, rgba(220,224,251,.55), transparent 62%), radial-gradient(ellipse 55% 45% at 92% 102%, rgba(243,221,208,.45), transparent 60%)';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[var(--bg)]" />
      <div className="absolute inset-0" style={{ background: wash }} />
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(ellipse 90% 80% at 50% 30%, #000 15%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 30%, #000 15%, transparent 85%)',
        }}
      />
    </div>
  );
}
