'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function SuperAdminConsolePage() {
  const [overview, setOverview] = useState<{
    stats?: Record<string, number>;
    recentAudit?: Array<Record<string, unknown>>;
  } | null>(null);
  const [users, setUsers] = useState<Array<Record<string, unknown>>>([]);
  const [orgs, setOrgs] = useState<Array<Record<string, unknown>>>([]);
  const [denied, setDenied] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const res = await fetch('/api/admin/overview');
    if (res.status === 401 || res.status === 403) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setDenied(d.error || 'Platform SUPER_ADMIN privileges required.');
      return;
    }
    if (res.ok) {
      setOverview(await res.json());
    }

    const [uRes, oRes] = await Promise.all([
      fetch('/api/admin/users'),
      fetch('/api/admin/organizations'),
    ]);
    if (uRes.ok) {
      const ud = (await uRes.json()) as { users: Array<Record<string, unknown>> };
      setUsers(ud.users ?? []);
    }
    if (oRes.ok) {
      const od = (await oRes.json()) as { organizations: Array<Record<string, unknown>> };
      setOrgs(od.organizations ?? []);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function toggleUserStatus(userId: string, current: string) {
    const next = current === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, status: next }),
    });
    await loadAll();
  }

  async function toggleOrgStatus(organizationId: string, current: string) {
    const next = current === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await fetch('/api/admin/organizations', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organizationId, status: next }),
    });
    await loadAll();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 min-w-0 mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-3xl font-extrabold">Super-Admin Platform Console</h1>
            <p className="text-xs text-slate-500">
              Audited platform operations enforced by SUPER_ADMIN role
            </p>
          </div>
          <Link href="/" className="text-xs font-semibold text-indigo-500 hover:underline">
            ← Home
          </Link>
        </div>

        {denied ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-6 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-rose-600 dark:text-rose-300">Access Denied</p>
              <p>{denied}</p>
            </div>
          </div>
        ) : (
          <>
            {overview?.stats && (
              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {Object.entries(overview.stats).map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                    <p className="text-xs uppercase font-semibold text-slate-500">{k}</p>
                    <p className="text-2xl font-extrabold mt-1">{v}</p>
                  </div>
                ))}
              </section>
            )}

            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="font-bold text-base">Users ({users.length})</h2>
                <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                  {users.map((u) => (
                    <div key={String(u.id)} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 py-1.5">
                      <span>
                        <strong>{String(u.name)}</strong> ({String(u.email)}) · {String(u.platform_role)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(String(u.id), String(u.account_status))}
                        className="rounded border border-slate-200 dark:border-slate-700 px-2 py-0.5 font-semibold"
                      >
                        {String(u.account_status)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <h2 className="font-bold text-base">Organizations ({orgs.length})</h2>
                <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                  {orgs.map((o) => (
                    <div key={String(o.id)} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 py-1.5">
                      <span>
                        <strong>{String(o.name)}</strong> ({String(o.slug)})
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleOrgStatus(String(o.id), String(o.status))}
                        className="rounded border border-slate-200 dark:border-slate-700 px-2 py-0.5 font-semibold"
                      >
                        {String(o.status)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
