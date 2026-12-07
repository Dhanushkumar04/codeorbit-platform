'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building2, KeyRound, Plus, Ticket } from 'lucide-react';
import { OrganizationRecord, OrgRole, PublicUser } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function InstitutionsPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [orgs, setOrgs] = useState<Array<{ organization: OrganizationRecord; role: OrgRole }>>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inviteToken, setInviteToken] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const meRes = await fetch('/api/auth/me');
    const meData = (await meRes.json()) as { user?: PublicUser | null };
    if (!meData.user) {
      router.push('/auth/login');
      return;
    }
    setUser(meData.user);
    const orgRes = await fetch('/api/institutions');
    if (orgRes.ok) {
      const orgData = (await orgRes.json()) as {
        organizations: Array<{ organization: OrganizationRecord; role: OrgRole }>;
      };
      setOrgs(orgData.organizations ?? []);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateOrg(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch('/api/institutions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, description }),
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(d.error || 'Failed to create organization.');
      return;
    }
    setName('');
    setSlug('');
    setDescription('');
    setMessage('Organization created.');
    await loadData();
  }

  async function handleJoinClassroom(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/classrooms/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: joinCode }),
    });
    const d = (await res.json().catch(() => ({}))) as { classroomId?: string; error?: string };
    if (!res.ok || !d.classroomId) {
      setError(d.error || 'Failed to join classroom.');
      return;
    }
    router.push(`/classroom/${d.classroomId}`);
  }

  async function handleAcceptInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch('/api/institutions/invitations/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: inviteToken }),
    });
    const d = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setError(d.error || 'Failed to accept invitation.');
      return;
    }
    setInviteToken('');
    setMessage('Invitation accepted.');
    await loadData();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 min-w-0 mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold">Institutions &amp; Classrooms</h1>
            <p className="text-sm text-slate-500">
              {user ? `Signed in as ${user.name} (${user.email})` : 'Loading account...'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/educator"
              className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-semibold"
            >
              Educator Dashboard
            </Link>
            <Link
              href="/account"
              className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white"
            >
              Account
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-300">
            {message}
          </div>
        )}

        {/* My Organizations */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="h-5 w-5 text-indigo-500" />
            <span>Your Organizations ({orgs.length})</span>
          </h2>
          {orgs.length === 0 ? (
            <p className="text-sm text-slate-500">
              You are not a member of any organization yet. Create one or join with an invitation/code below.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {orgs.map(({ organization, role }) => (
                <Link
                  key={organization.id}
                  href={`/institutions/${organization.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 hover:border-indigo-500 transition-colors"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
                    <span>{role}</span>
                    <span>{organization.status}</span>
                  </div>
                  <h3 className="font-bold text-base">{organization.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{organization.description || organization.slug}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Forms Grid */}
        <section className="grid gap-6 md:grid-cols-3">
          <form
            onSubmit={handleCreateOrg}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-indigo-500" />
              <span>Create Organization</span>
            </h3>
            <input
              required
              placeholder="Organization Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              required
              placeholder="slug-name"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white"
            >
              Create Organization
            </button>
          </form>

          <form
            onSubmit={handleJoinClassroom}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-emerald-500" />
              <span>Join Classroom by Code</span>
            </h3>
            <input
              required
              placeholder="CO-XXXXXXXX"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-600 py-2 text-xs font-semibold text-white"
            >
              Enroll in Classroom
            </button>
          </form>

          <form
            onSubmit={handleAcceptInvite}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <h3 className="font-bold text-sm flex items-center gap-1.5">
              <Ticket className="h-4 w-4 text-amber-500" />
              <span>Accept Invitation Token</span>
            </h3>
            <input
              required
              placeholder="Paste invitation token"
              value={inviteToken}
              onChange={(e) => setInviteToken(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white"
            >
              Accept Invitation
            </button>
          </form>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
