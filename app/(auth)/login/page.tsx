'use client';

import { useState, Suspense } from 'react';
import { authClient } from '@/lib/auth/client';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const { error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message || 'Invalid email or password.');
        setLoading(false);
      } else {
        router.push('/');
        router.refresh();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign-in failed.';
      setErrorMsg(message);
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg('');

    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/',
      });

      if (error) {
        setErrorMsg(error.message || 'Google sign-in failed.');
        setLoading(false);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed.';
      setErrorMsg(message);
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-[var(--bg-sidebar)] border border-[var(--border-color)] rounded-xl p-8 shadow-sm">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--fg-main)]">
          <span className="text-lg">◈</span> CodeBook
        </div>
        <p className="text-xs text-[var(--muted-fg)] mt-2">
          Sign in to access your digital coding notebooks
        </p>
      </div>

      {/* Error Alert */}
      {(errorMsg || searchParams.get('error')) && (
        <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-lg">
          {errorMsg || 'Authentication failed. Please try again.'}
        </div>
      )}

      {/* Google OAuth Button */}
      <button
        onClick={handleGoogleLogin}
        disabled={loading}
        type="button"
        className="w-full h-10 px-4 flex items-center justify-center gap-3 bg-[var(--bg-main)] border border-[var(--border-color)] hover:bg-[var(--border-color)]/30 text-[var(--fg-main)] font-medium text-xs rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        Continue with Google
      </button>

      {/* Divider */}
      <div className="relative my-6 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--border-color)]" />
        </div>
        <span className="relative bg-[var(--bg-sidebar)] px-3 text-[10px] uppercase text-[var(--muted-fg)] font-semibold">
          Or with email
        </span>
      </div>

      {/* Email Password Form */}
      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div>
          <label className="block text-[11px] font-medium text-[var(--muted-fg)] mb-1">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            className="w-full h-9 px-3 bg-[var(--bg-main)] border border-[var(--border-color)] focus:border-[var(--accent)] rounded-lg text-xs outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[var(--muted-fg)] mb-1">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full h-9 px-3 bg-[var(--bg-main)] border border-[var(--border-color)] focus:border-[var(--accent)] rounded-lg text-xs outline-none transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-9 bg-[var(--fg-main)] text-[var(--bg-main)] hover:opacity-90 font-medium text-xs rounded-lg transition-opacity disabled:opacity-50 cursor-pointer"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      {/* Footer */}
      <div className="text-center mt-6 text-xs text-[var(--muted-fg)]">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-[var(--fg-main)] font-semibold hover:underline">
          Sign up
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] text-[var(--fg-main)] px-4">
      <Suspense fallback={<div className="text-xs text-[var(--muted-fg)]">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
