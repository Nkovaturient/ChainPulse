import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Sora, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { PlansModalProvider } from '@/contexts/PlansModalContext';
import JotformFeedback from '@/components/JotformFeedback';
import SmoothScroll from '@/components/motion/SmoothScroll';

/* UI + data surfaces */
const geistSans = Geist({ variable: '--font-geist', subsets: ['latin'], display: 'swap' });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'], display: 'swap' });

/* Display voice — geometric grotesk, Trajectory's Beltram substitute */
const sora = Sora({ variable: '--font-sora', subsets: ['latin'], display: 'swap' });

/* Editorial voice — pull-quotes, numerals, eyebrows */
const instrumentSerif = Instrument_Serif({
  variable: '--font-instrument',
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'ChainPulse — Crypto intelligence, one query away',
    template: '%s · ChainPulse',
  },
  description:
    'Ask in English, Hindi or Bengali. Live prices, whale moves, DeFi TVL, staking yields and sourced news — one read-only answer, no wallet, no subscription.',
  applicationName: 'ChainPulse',
  keywords: [
    'crypto intelligence',
    'on-chain analytics',
    'whale transactions',
    'DeFi TVL',
    'staking yields',
    'crypto news',
    'multilingual AI',
  ],
  openGraph: {
    title: 'ChainPulse — Crypto intelligence, one query away',
    description:
      'Agentic mediator for crypto intel. Live prices, whale moves, DeFi TVL and sourced news in one answer.',
    type: 'website',
    siteName: 'ChainPulse',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChainPulse — Crypto intelligence, one query away',
    description: 'Read-only crypto intelligence. No wallet, no subscription.',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f8f1' },
    { media: '(prefers-color-scheme: dark)', color: '#14151b' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${geistSans.variable} ${geistMono.variable} ${sora.variable} ${instrumentSerif.variable}`}
    >
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <SmoothScroll>
            <AuthProvider>
              <PlansModalProvider>
                {children}
                <JotformFeedback />
              </PlansModalProvider>
            </AuthProvider>
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
