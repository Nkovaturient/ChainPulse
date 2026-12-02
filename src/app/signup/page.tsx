'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AuthShell from '@/components/AuthShell';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import AuthDivider from '@/components/auth/AuthDivider';
import { useAuth } from '@/contexts/AuthContext';
import { safePostAuthPath } from '@/lib/auth-redirect';
import type { UserRole } from '@/types';

const ROLES: { value: UserRole; label: string; icon: string; hint: string }[] = [
  { value: 'student',          label: 'Student',          icon: '🎓', hint: 'Learning about crypto' },
  { value: 'trader',           label: 'Trader',           icon: '📊', hint: 'Active market participant' },
  { value: 'crypto_investor',  label: 'Investor',         icon: '💼', hint: 'Long-term portfolio' },
  { value: 'just_exploring',   label: 'Just Exploring',   icon: '🧭', hint: 'Curious, no commitments' },
  { value: 'tech_savvy',       label: 'Tech / Builder',   icon: '⚙️', hint: 'Dev or protocol researcher' },
];

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();

  const isOAuth = params.get('oauth') === '1';
  const nextParam = params.get('next');

  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [role, setRole] = useState<UserRole | ''>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOAuth) setStep(2);
  }, [isOAuth]);

  const nextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !username || !password) return;
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setStep(2);
  };

  const submit = async () => {
    if (!role) { setError('Please choose your role.'); return; }
    if (isOAuth && !username) { setError('Please choose a username.'); return; }
    setLoading(true);
    setError('');
    try {
      const endpoint = isOAuth ? '/api/auth/oauth/complete' : '/api/auth/register';
      const body = isOAuth
        ? { username, role }
        : { email, username, password, role };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        if (!isOAuth) setStep(1);
        setError(data.error ?? 'Registration failed.');
        return;
      }
      await refresh();
      const dest = safePostAuthPath(nextParam, '/dashboard');
      window.location.assign(dest);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const shellSubtitle = isOAuth
    ? 'Almost there — pick a username and role'
    : 'Join ChainPulse — free, no wallet needed';

  return (
    <AuthShell title="Create account" subtitle={shellSubtitle}>
      {step === 1 ? (
        <form onSubmit={nextStep} className="space-y-4">
          <GoogleSignInButton next={nextParam} />
          <AuthDivider />

          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Field label="Username" value={username} onChange={setUsername} placeholder="satoshi42" />

          <div>
            <label className="field-label">Password</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
                className="field-input pr-14"
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5f6a78] transition-colors hover:text-[#253241]">
                {showPwd ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && <ErrorBox msg={error} />}

          <button type="submit" disabled={!email || !username || !password} className="btn-auth mt-1">
            Continue →
          </button>

          <p className="mt-2 text-center text-xs text-[#5f6a78]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => {
                const n = params.get('next');
                router.push(n ? `/login?next=${encodeURIComponent(n)}` : '/login');
              }}
              className="font-medium text-[#334861] underline underline-offset-2 transition-colors hover:text-[#253241]">
              Sign in
            </button>
          </p>
        </form>
      ) : (
        <div className="space-y-6 animate-fade-up">
          {isOAuth && (
            <Field label="Username" value={username} onChange={setUsername} placeholder="satoshi42" />
          )}

          <div>
            <p className="field-label mb-3">How do you describe yourself?</p>
            <div className="space-y-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={`role-option ${role === r.value ? 'role-option--active' : ''}`}
                  aria-pressed={role === r.value}
                >
                  <span className="shrink-0 text-lg">{r.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-[#253241]">{r.label}</div>
                    <div className="text-[11px] text-[#5f6a78]">{r.hint}</div>
                  </div>
                  {role === r.value && (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#334861] text-[9px] text-[#f7f8f1]">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {error && <ErrorBox msg={error} />}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (isOAuth) {
                  router.push(nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : '/login');
                  return;
                }
                setStep(1);
                setError('');
              }}
              className="btn btn-ghost flex-1 !h-12 !text-[13px]"
            >
              ← Back
            </button>
            <button type="button" onClick={submit} disabled={!role || loading || (isOAuth && !username)}
              className="btn-auth flex-[2]" style={{ width: 'auto' }}>
              {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </div>
        </div>
      )}

      {/* Step indicator */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {[1, 2].map((s) => (
          <div
            key={s}
            className="h-1 rounded-full transition-all duration-300"
            style={{
              width: step === s ? 20 : 6,
              background: step === s ? '#334861' : '#dcded2',
            }}
          />
        ))}
      </div>
    </AuthShell>
  );
}

function SignupFallback() {
  return (
    <AuthShell title="Create account" subtitle="Join ChainPulse — free, no wallet needed">
      <div className="flex justify-center py-12">
        <span className="h-7 w-7 animate-spin rounded-full border-2 border-[#e3e5da] border-t-[#334861]" />
      </div>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<SignupFallback />}>
      <SignupForm />
    </Suspense>
  );
}

function Field({ label, type = 'text', value, onChange, placeholder }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} required className="field-input" />
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="auth-error">{msg}</div>
  );
}
