import { useState, type SubmitEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated, login, openSignupModal } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to="/activities" replace />;
  }

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/activities', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-4xl items-center gap-8 py-8 md:grid-cols-2">
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-wider text-sky-400 uppercase">
          Activity Tracker
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
          Plan, update, and track your daily activities.
        </h1>
        <p className="text-sm leading-relaxed text-slate-400">
          Sign in to view your workspace, create new entries, and manage activity details.
        </p>
        <div className="pt-1">
          <Link
            to="/about"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 transition hover:text-sky-300 hover:underline"
          >
            About this project →
          </Link>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        {submitting && (
          <div
            aria-live="polite"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/60 backdrop-blur-[1px]"
          >
            <Spinner className="h-6 w-6 text-sky-400" />
            <span className="text-xs font-medium text-slate-200">Signing in...</span>
          </div>
        )}

        <h2 className="mb-4 text-lg font-semibold text-slate-100">Log in</h2>

        <form onSubmit={handleSubmit} className="space-y-4" aria-busy={submitting}>
          <div>
            <label htmlFor="login-email" className="mb-1 block text-sm text-slate-300">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={submitting}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-sm text-slate-300">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              disabled={submitting}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-sky-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Spinner className="h-4 w-4 text-slate-950" />}
            <span>{submitting ? 'Signing in...' : 'Log in'}</span>
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          Need an account?{' '}
          <button
            type="button"
            disabled={submitting}
            onClick={openSignupModal}
            className="text-sky-400 hover:underline disabled:opacity-50"
          >
            Sign up
          </button>
        </p>
      </div>
    </section>
  );
}