'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import SplashScreen from '@/components/SplashScreen';
import MarketingNav from '@/components/marketing/MarketingNav';
import Hero from '@/components/marketing/Hero';
import SourceStrip from '@/components/marketing/SourceStrip';
import Voices from '@/components/marketing/Voices';
import Pipeline from '@/components/marketing/Pipeline';
import Capabilities from '@/components/marketing/Capabilities';
import Guardrails from '@/components/marketing/Guardrails';
import ClosingCTA from '@/components/marketing/ClosingCTA';
import SiteFooter from '@/components/layout/SiteFooter';

const SPLASH_KEY = 'chainpulse-splash-seen';

export default function LandingPage() {
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem(SPLASH_KEY)) setShowSplash(true);
  }, []);

  const handleSplashComplete = useCallback(() => {
    sessionStorage.setItem(SPLASH_KEY, '1');
    setShowSplash(false);
  }, []);

  return (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen key="splash" onComplete={handleSplashComplete} />}
      </AnimatePresence>

      <div className="surface-paper relative min-h-screen overflow-x-clip">
        <div className="grain" aria-hidden />

        <MarketingNav />

        <main id="main">
          <Hero />
          <SourceStrip />
          <Voices />
          <Pipeline />
          <Capabilities />
          <Guardrails />
          <ClosingCTA />
        </main>

        <SiteFooter variant="landing" />
      </div>
    </>
  );
}
