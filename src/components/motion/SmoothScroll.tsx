'use client';

/**
 * SmoothScroll — Lenis inertial scrolling, safe by default.
 *
 * • Disabled entirely for prefers-reduced-motion
 * • Pauses when any overlay locks body scroll (modals, splash)
 * • Resets to the top on route change
 * • Exposes `useSmoothScroll()` for anchor jumps
 * ~3kb, no transitive deps.
 */

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';

type ScrollApi = {
  scrollTo: (target: string | number | HTMLElement, opts?: { offset?: number }) => void;
  stop?: () => void;
  start?: () => void;
};

const Ctx = createContext<ScrollApi>({ scrollTo: () => {} });

export function useSmoothScroll() {
  return useContext(Ctx);
}

function reducedMotion() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<LenisRef>(null);
  const [enabled, setEnabled] = useState(false);

  // Only mount Lenis in the browser, and never for reduced-motion users.
  useEffect(() => {
    setEnabled(!reducedMotion());
  }, []);

  // Stop/start around scroll locks (plans modal, splash, mobile nav sheet).
  useEffect(() => {
    if (!enabled) return;
    const body = document.body;

    const sync = () => {
      const locked =
        body.style.overflow === 'hidden' || body.dataset.scrollLock === 'true';
      const lenis = lenisRef.current?.lenis;
      if (!lenis) return;
      if (locked) lenis.stop();
      else lenis.start();
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(body, { attributes: true, attributeFilter: ['style', 'data-scroll-lock'] });
    return () => observer.disconnect();
  }, [enabled]);

  // New route → jump to top without animating.
  useEffect(() => {
    lenisRef.current?.lenis?.scrollTo(0, { immediate: true });
  }, [pathname]);

  if (!enabled) {
    return (
      <Ctx.Provider
        value={{
          scrollTo: (target) => {
            if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'auto' });
            else if (typeof target === 'string') document.querySelector(target)?.scrollIntoView({ behavior: 'auto' });
            else target.scrollIntoView({ behavior: 'auto' });
          },
        }}
      >
        {children}
      </Ctx.Provider>
    );
  }

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        lerp: 0.11,
        duration: 1.15,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.5,
      }}
    >
      <LenisBridge>{children}</LenisBridge>
    </ReactLenis>
  );
}

function LenisBridge({ children }: { children: React.ReactNode }) {
  const lenis = useLenis();

  return (
    <Ctx.Provider
      value={{
        scrollTo: (target, opts) => {
          if (!lenis) {
            if (typeof target === 'string') document.querySelector(target)?.scrollIntoView();
            return;
          }
          lenis.scrollTo(target, { offset: opts?.offset ?? -96, duration: 1.2 });
        },
        stop: () => lenis?.stop(),
        start: () => lenis?.start(),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
