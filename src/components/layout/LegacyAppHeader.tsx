'use client';

import { useRouter } from 'next/navigation';
import { Moon, Search, Sun, Zap } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import ChainMark from '@/components/brand/ChainMark';

export type AppSurface = 'console' | 'explorer' | 'insider' | 'dashboard';

interface LegacyAppHeaderProps {
  surface: AppSurface;
  showSidebarToggle?: boolean;
  sidebarOpen?: boolean;
  onSidebarToggle?: () => void;
  trustBanner?: string;
  extraControls?: React.ReactNode;
  onSignOut?: () => void;
}

function SurfaceMark() {
  return <ChainMark className="h-5 w-5" />;
}

export function SidebarToggleButton({
  sidebarOpen,
  onSidebarToggle,
}: {
  sidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSidebarToggle}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text)]"
      title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
      aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
    >
      {sidebarOpen ? (
        <svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="1" width="14" height="12" rx="2" />
          <line x1="5" y1="1" x2="5" y2="13" />
          <polyline points="9,5 7,7 9,9" />
        </svg>
      ) : (
        <svg width="16" height="14" viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="1" width="14" height="12" rx="2" />
          <line x1="5" y1="1" x2="5" y2="13" />
          <polyline points="7,5 9,7 7,9" />
        </svg>
      )}
    </button>
  );
}

function ThemeToggleButton() {
  const { theme, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text)]"
      title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" strokeWidth={1.7} /> : <Moon className="h-4 w-4" strokeWidth={1.7} />}
    </button>
  );
}

function UserPill({ onClick }: { onClick: () => void }) {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text)] sm:flex"
    >
      <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#334861] text-[9px] font-semibold text-white">
        {user.username[0].toUpperCase()}
      </span>
      {user.username}
    </button>
  );
}

export default function LegacyAppHeader({
  surface,
  showSidebarToggle,
  sidebarOpen,
  onSidebarToggle,
  trustBanner,
  extraControls,
  onSignOut,
}: LegacyAppHeaderProps) {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut();
      return;
    }
    void logout();
  };

  if (surface === 'dashboard') {
    return (
      <>
        <button type="button" onClick={() => router.push('/')} className="flex items-center gap-2 text-[var(--text)]">
          <SurfaceMark />
          <span className="hidden text-sm font-semibold tracking-[-0.02em] sm:block">ChainPulse</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-card2)] text-[var(--text-muted)]"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" strokeWidth={1.7} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg-card2)] px-3 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
          >
            Sign out
          </button>
        </div>
      </>
    );
  }

  if (surface === 'console') {
    return (
      <>
        <div className="flex items-center gap-2">
          {showSidebarToggle && (
            <SidebarToggleButton sidebarOpen={sidebarOpen} onSidebarToggle={onSidebarToggle} />
          )}
        </div>
        {trustBanner && (
          <div className="hidden rounded-full border border-[var(--border)] px-3 py-1 text-[10px] uppercase tracking-[0.1em] text-[var(--text-muted)] sm:block">
            {trustBanner}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => router.push('/explorer')}
            className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text)] sm:flex"
            title="Wallet Explorer"
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.7} /> Explorer
          </button>
          <button
            type="button"
            onClick={() => router.push('/insider')}
            className="hidden items-center gap-1.5 rounded-lg border border-[#e8d9b5]/25 bg-[#e8d9b5]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#e8d9b5] transition-colors hover:bg-[#e8d9b5]/16 sm:flex"
            title="Insider Bot"
          >
            <Zap className="h-3.5 w-3.5" strokeWidth={1.7} /> Insider
          </button>
          {user && <UserPill onClick={() => router.push('/dashboard')} />}
          {extraControls}
          <ThemeToggleButton />
        </div>
      </>
    );
  }

  if (surface === 'explorer') {
    return (
      <>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => router.push('/')} className="flex items-center gap-1.5 text-[var(--text)]">
            <SurfaceMark />
            <span className="hidden text-sm font-semibold tracking-[-0.02em] sm:block">ChainPulse</span>
          </button>
          <span className="rounded-md border border-[#aeb8f2]/25 bg-[#aeb8f2]/12 px-2 py-0.5 font-mono text-[10px] text-[#c9c3f0]">
            Explorer
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {user && <UserPill onClick={() => router.push('/dashboard')} />}
          <button
            type="button"
            onClick={() => router.push('/app')}
            className="rounded-lg px-2.5 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text)]"
          >
            Console
          </button>
          <ThemeToggleButton />
        </div>
      </>
    );
  }

  // insider (legacy header — only used when elite access is inactive)
  return (
    <>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => router.push('/app')} className="flex items-center gap-2 text-[var(--text)]">
          <SurfaceMark />
          <span className="hidden text-sm font-semibold tracking-[-0.02em] sm:block">ChainPulse</span>
        </button>
        <span className="flex items-center gap-1.5 rounded-md border border-[#e8d9b5]/25 bg-[#e8d9b5]/12 px-2 py-0.5 font-mono text-[10px] text-[#e8d9b5]">
          <Zap size={10} strokeWidth={1.8} /> Insider
        </span>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
        {user?.username && <span className="hidden sm:block">{user.username}</span>}
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="rounded-lg px-2.5 py-1.5 text-[11px] text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-card2)] hover:text-[var(--text)]"
        >
          Dashboard
        </button>
      </div>
    </>
  );
}

export { ThemeToggleButton, UserPill };
