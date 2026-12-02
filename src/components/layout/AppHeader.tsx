'use client';

import { useRouter } from 'next/navigation';
import { Zap } from 'lucide-react';
import { useBillingStatus } from '@/hooks/useBillingStatus';
import { useAuth } from '@/contexts/AuthContext';
import ChainMark from '@/components/brand/ChainMark';
import FeatureNav from '@/components/layout/FeatureNav';
import LegacyAppHeader, {
  SidebarToggleButton,
  ThemeToggleButton,
  type AppSurface,
} from '@/components/layout/LegacyAppHeader';

interface AppHeaderProps {
  surface: AppSurface;
  showSidebarToggle?: boolean;
  sidebarOpen?: boolean;
  onSidebarToggle?: () => void;
  trustBanner?: string;
  extraControls?: React.ReactNode;
  onSignOut?: () => void;
  className?: string;
}

const PRODUCT_SURFACES: AppSurface[] = ['console', 'explorer', 'insider'];

export default function AppHeader({
  surface,
  showSidebarToggle,
  sidebarOpen,
  onSidebarToggle,
  trustBanner,
  extraControls,
  onSignOut,
  className = '',
}: AppHeaderProps) {
  const router = useRouter();
  const { eliteActive, premiumActive, insiderAccess, loading: billingLoading } = useBillingStatus();
  const { user, logout } = useAuth();

  const handleSignOut = () => {
    if (onSignOut) {
      onSignOut();
      return;
    }
    void logout();
  };

  if (PRODUCT_SURFACES.includes(surface)) {
    const plan = eliteActive ? 'elite' : premiumActive ? 'premium' : null;
    return (
      <header className={['app-header app-header--product sticky top-0 z-30 flex-shrink-0', className].filter(Boolean).join(' ')}>
        <div className="app-header__left flex min-w-0 items-center gap-2.5">
          {showSidebarToggle && surface === 'console' && (
            <SidebarToggleButton sidebarOpen={sidebarOpen} onSidebarToggle={onSidebarToggle} />
          )}
          <button
            type="button"
            onClick={() => router.push('/app')}
            className="flex min-w-0 items-center gap-2 text-[var(--text)]"
            aria-label="ChainPulse console"
          >
            <ChainMark className="h-6 w-6 shrink-0" />
            <span className="hidden truncate text-[15px] font-semibold tracking-[-0.02em] sm:block">
              ChainPulse
            </span>
          </button>
        </div>

        <div className="app-header__center">
          <FeatureNav insiderLocked={!billingLoading && !insiderAccess} />
        </div>

        <div className="app-header__right flex items-center justify-end gap-2">
          {extraControls}
          {plan && (
            <span className={['plan-chip', plan === 'elite' ? 'plan-chip--elite' : 'plan-chip--premium'].join(' ')}>
              {plan === 'elite' && <Zap size={13} aria-hidden />}
              {plan === 'elite' ? 'Elite' : 'Premium'}
            </span>
          )}
          {user && (
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)] py-1 pl-1 pr-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--bg-card2)] sm:flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#334861] text-xs font-semibold text-white">
                {user.username[0]?.toUpperCase()}
              </span>
              <span className="max-w-[9rem] truncate">{user.username}</span>
            </button>
          )}
          <ThemeToggleButton />
        </div>
      </header>
    );
  }

  const headerClass = [
    'app-header flex-shrink-0 z-20 px-4 py-3 gap-4 relative',
    eliteActive ? 'app-header--elite' : 'flex items-center justify-between',
    'sticky top-0 z-50 px-5',
    className,
  ].filter(Boolean).join(' ');

  if (!eliteActive) {
    return (
      <header className={headerClass}>
        <LegacyAppHeader
          surface={surface}
          showSidebarToggle={showSidebarToggle}
          sidebarOpen={sidebarOpen}
          onSidebarToggle={onSidebarToggle}
          trustBanner={trustBanner}
          extraControls={extraControls}
          onSignOut={onSignOut}
        />
      </header>
    );
  }

  return (
    <header className={headerClass}>
      <div className="app-header__left flex items-center gap-2">
        <button type="button" onClick={() => router.push('/')} className="flex items-center gap-2 text-[var(--text)]">
          <ChainMark className="h-6 w-6" />
          <span className="hidden text-[15px] font-semibold tracking-[-0.02em] sm:block">ChainPulse</span>
        </button>
        <span className="plan-chip plan-chip--elite">
          <Zap size={13} aria-hidden /> Elite
        </span>
      </div>

      <div className="app-header__center">
        <FeatureNav insiderLocked={false} />
      </div>

      <div className="app-header__right flex items-center justify-end gap-2">
        {user && (
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)] py-1 pl-1 pr-3 text-sm font-medium text-[var(--text)] sm:flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#a16207] text-xs font-semibold text-white">
              {user.username[0]?.toUpperCase()}
            </span>
            <span className="hidden max-w-[9rem] truncate md:inline">{user.username}</span>
          </button>
        )}
        {extraControls}
        <ThemeToggleButton />
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg border border-[var(--border)] bg-[var(--bg-card2)] px-3 py-1.5 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
