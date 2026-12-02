'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import AuthDivider from '@/components/auth/AuthDivider';
import { useAuth } from '@/contexts/AuthContext';
import { safePostAuthPath } from '@/lib/auth-redirect';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  missing_code: 'Google sign-in was cancelled or interrupted.',
  exchange: 'Could not complete Google sign-in. Please try again.',
  no_email: 'Your Google account did not provide an email address.',
  config: 'Google sign-in is not configured on this server.',
  server: 'Something went wrong during Google sign-in.',
};

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const nextParam = params.get('next');
  const oauthError =
    params.get('error') === 'oauth'
      ? OAUTH_ERROR_MESSAGES[params.get('reason') ?? ''] ?? 'Google sign-in failed. Please try again.'
      : '';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setError(data.error ?? 'Login failed.'); return; }
      await refresh();
      const dest = safePostAuthPath(params.get('next'), '/dashboard');
      window.location.assign(dest);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your ChainPulse account">
      <form onSubmit={submit} className="space-y-4">
        <GoogleSignInButton next={nextParam} disabled={loading} />
        <AuthDivider />

        <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" disabled={loading} />

        <div>
          <label className="field-label">Password</label>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
              required
              className="field-input pr-14"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5f6a78] transition-colors hover:text-[#253241]"
            >
              {showPwd ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {(error || oauthError) && <div className="auth-error">{error || oauthError}</div>}

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="btn-auth mt-1"
        >
          {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="mt-2 text-center text-xs text-[#5f6a78]">
          No account?{' '}
          <button
            type="button"
            onClick={() => {
              const n = params.get('next');
              router.push(n ? `/signup?next=${encodeURIComponent(n)}` : '/signup');
            }}
            className="font-medium text-[#334861] underline underline-offset-2 transition-colors hover:text-[#253241]">
            Create one
          </button>
        </p>
      </form>
    </AuthShell>
  );
}

function LoginFallback() {
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your ChainPulse account">
      <div className="flex justify-center py-12">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#e3e5da] border-t-[#334861]" />
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}

function Field({
  label, type = 'text', value, onChange, placeholder, disabled,
}: {
  label: string; type?: string; value: string;
  onChange: (v: string) => void; placeholder: string; disabled?: boolean;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required
        className="field-input"
      />
    </div>
  );
}
