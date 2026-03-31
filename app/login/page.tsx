'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Logged in successfully. Go back to Reader.');
      }
    } catch (error) {
      const fallback = error instanceof Error ? error.message : 'Unknown auth error';
      setMessage(fallback);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signUp({ email, password });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Sign-up success. Check your email for verification link.');
      }
    } catch (error) {
      const fallback = error instanceof Error ? error.message : 'Unknown auth error';
      setMessage(fallback);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4">
      <section className="w-full rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold">Login</h1>
        <p className="mt-1 text-sm text-slate-500">Use email/password authentication with Supabase.</p>

        <form onSubmit={handleSignIn} className="mt-6 space-y-3">
          <input
            type="email"
            required
            className="w-full rounded-lg border border-border p-2 text-sm"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <input
            type="password"
            required
            className="w-full rounded-lg border border-border p-2 text-sm"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Loading...' : 'Sign In'}
            </Button>
            <Button type="button" variant="outline" disabled={loading} onClick={() => void handleSignUp()}>
              Sign Up
            </Button>
          </div>
        </form>

        {message ? <p className="mt-4 text-sm text-slate-600">{message}</p> : null}

        <Link className="mt-5 block text-sm text-blue-600 hover:underline" href="/">
          ← Back to Reader
        </Link>
      </section>
    </main>
  );
}
