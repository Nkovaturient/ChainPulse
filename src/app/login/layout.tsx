import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your ChainPulse account to ask questions, inspect wallets and manage your plan.',
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
