import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create a free ChainPulse account. Read-only crypto intelligence, no wallet connection required.',
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
