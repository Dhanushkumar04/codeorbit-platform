'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    const d = (await res.json().catch(() => ({}))) as { reset?: boolean; error?: string };
    setStatus(d.reset ? 'Password updated. You may now sign in.' : d.error || 'Reset failed.');
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h1 className="text-xl font-extrabold">Set New Password</h1>
          <label className="block text-xs font-semibold space-y-1">
            <span>Reset Token</span>
            <input
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold space-y-1">
            <span>New Password</span>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white"
          >
            Update Password
          </button>
          {status && (
            <p className="text-xs">
              {status}{' '}
              <Link href="/auth/login" className="text-indigo-500 underline">
                Sign in
              </Link>
            </p>
          )}
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
