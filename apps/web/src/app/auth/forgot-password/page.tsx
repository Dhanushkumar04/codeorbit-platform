'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      message?: string;
      devResetToken?: string;
    };
    setMessage(data.message ?? 'Request submitted.');
    setDevToken(data.devResetToken ?? null);
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h1 className="text-xl font-extrabold">Reset Password</h1>
          <label className="block text-xs font-semibold space-y-1">
            <span>Email Address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white"
          >
            Initiate Reset
          </button>
          {message && <p className="text-xs text-emerald-600 dark:text-emerald-400">{message}</p>}
          {devToken && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs space-y-1">
              <p className="font-semibold">Development Reset Token (No Email Provider Configured):</p>
              <code className="block break-all">{devToken}</code>
              <Link href="/auth/reset-password" className="text-indigo-500 underline">
                Continue to Reset Password →
              </Link>
            </div>
          )}
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
