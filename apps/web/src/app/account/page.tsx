'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PublicUser } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { user?: PublicUser | null }) => {
        if (!d.user) {
          router.push('/auth/login');
          return;
        }
        setUser(d.user);
        setName(d.user.name);
      })
      .catch(() => {});
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      const d = (await res.json()) as { user: PublicUser };
      setUser(d.user);
      setMessage('Profile updated.');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/auth/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-2xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Account Profile</h1>
          <div className="flex gap-2">
            <Link
              href="/account/security"
              className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold"
            >
              Security
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Sign Out
            </button>
          </div>
        </div>

        {user && (
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <p className="text-xs text-slate-500">
              Email: <strong>{user.email}</strong> · Role: <strong>{user.platformRole}</strong>
            </p>
            <label className="block text-xs font-semibold space-y-1">
              <span>Display Name</span>
              <input
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
            >
              Save Profile
            </button>
            {message && <p className="text-xs text-emerald-500">{message}</p>}
          </form>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
