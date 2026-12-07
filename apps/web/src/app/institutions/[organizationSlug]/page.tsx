'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  AuditLogRecord,
  ClassroomRecord,
  INVITABLE_ORG_ROLES,
  OrganizationMembershipRecord,
  OrganizationRecord,
  OrgRole,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function OrganizationDetailPage() {
  const params = useParams<{ organizationSlug: string }>();
  const router = useRouter();
  const slug = params.organizationSlug;

  const [org, setOrg] = useState<OrganizationRecord | null>(null);
  const [role, setRole] = useState<OrgRole | null>(null);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [classrooms, setClassrooms] = useState<ClassroomRecord[]>([]);
  const [members, setMembers] = useState<OrganizationMembershipRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [clsName, setClsName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<(typeof INVITABLE_ORG_ROLES)[number]>('STUDENT');
  const [devInviteToken, setDevInviteToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const res = await fetch(`/api/institutions/${encodeURIComponent(slug)}`);
    if (res.status === 401) {
      router.push('/auth/login');
      return;
    }
    if (!res.ok) {
      setError('Unable to load organization or access denied.');
      return;
    }
    const d = (await res.json()) as {
      organization: OrganizationRecord;
      role: OrgRole;
      stats: Record<string, number>;
      canReadAudit?: boolean;
    };
    setOrg(d.organization);
    setRole(d.role);
    setStats(d.stats ?? {});

    const clsRes = await fetch(`/api/institutions/${encodeURIComponent(slug)}/classrooms`);
    if (clsRes.ok) {
      const cd = (await clsRes.json()) as { classrooms: ClassroomRecord[] };
      setClassrooms(cd.classrooms ?? []);
    }

    const memRes = await fetch(`/api/institutions/${encodeURIComponent(slug)}/members`);
    if (memRes.ok) {
      const md = (await memRes.json()) as { members: OrganizationMembershipRecord[] };
      setMembers(md.members ?? []);
    }

    if (d.canReadAudit) {
      const audRes = await fetch(`/api/institutions/${encodeURIComponent(slug)}/audit`);
      if (audRes.ok) {
        const ad = (await audRes.json()) as { logs: AuditLogRecord[] };
        setAuditLogs(ad.logs ?? []);
      }
    }
  }, [router, slug]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleCreateClassroom(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch(`/api/institutions/${encodeURIComponent(slug)}/classrooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: clsName }),
    });
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setError(d.error || 'Failed to create classroom.');
      return;
    }
    setClsName('');
    await loadAll();
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDevInviteToken(null);
    const res = await fetch(`/api/institutions/${encodeURIComponent(slug)}/invitations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    });
    const d = (await res.json().catch(() => ({}))) as {
      devInvitationToken?: string;
      error?: string;
    };
    if (!res.ok) {
      setError(d.error || 'Failed to create invitation.');
      return;
    }
    setInviteEmail('');
    if (d.devInvitationToken) setDevInviteToken(d.devInvitationToken);
    await loadAll();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 min-w-0 mx-auto max-w-6xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase text-indigo-500">
              {role ?? 'Member'} · {org?.status ?? ''}
            </p>
            <h1 className="text-3xl font-extrabold">{org?.name ?? 'Organization'}</h1>
          </div>
          <Link href="/institutions" className="text-xs font-semibold text-indigo-500 hover:underline">
            ← All Institutions
          </Link>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
            {error}
          </div>
        )}

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Members', stats.memberCount ?? 0],
            ['Educators', stats.educatorCount ?? 0],
            ['Students', stats.studentCount ?? 0],
            ['Classrooms', stats.classroomCount ?? 0],
            ['Active Assignments', stats.activeAssignmentCount ?? 0],
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500 uppercase font-semibold">{label}</p>
              <p className="text-2xl font-extrabold mt-1">{val}</p>
            </div>
          ))}
        </section>

        {/* Classrooms */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Classrooms ({classrooms.length})</h2>
          {(role === 'OWNER' || role === 'ADMIN' || role === 'EDUCATOR') && (
            <form onSubmit={handleCreateClassroom} className="flex flex-wrap gap-2">
              <input
                required
                placeholder="New classroom name..."
                value={clsName}
                onChange={(e) => setClsName(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs min-w-[240px]"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Create Classroom
              </button>
            </form>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classrooms.map((c) => (
              <Link
                key={c.id}
                href={`/classroom/${c.id}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 hover:border-indigo-500"
              >
                <div className="flex justify-between text-[11px] text-slate-500 uppercase font-semibold">
                  <span>{c.status}</span>
                  <span>{c.studentCount ?? 0} students</span>
                </div>
                <h3 className="font-bold text-base">{c.name}</h3>
                <p className="text-xs text-slate-500">Educator: {c.educatorName ?? c.educatorUserId}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Invitations & Members */}
        {(role === 'OWNER' || role === 'ADMIN') && (
          <section className="grid gap-6 md:grid-cols-2">
            <form
              onSubmit={handleInvite}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <h2 className="font-bold text-base">Invite Member</h2>
              <input
                type="email"
                required
                placeholder="member@school.edu"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              />
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as (typeof INVITABLE_ORG_ROLES)[number])}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs"
              >
                {INVITABLE_ORG_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Create Invitation
              </button>
              {devInviteToken && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs">
                  <p className="font-semibold">Dev Invitation Token (No Email Provider Configured):</p>
                  <code className="break-all">{devInviteToken}</code>
                </div>
              )}
            </form>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
              <h2 className="font-bold text-base">Organization Members ({members.length})</h2>
              <div className="space-y-1.5 max-h-60 overflow-y-auto text-xs">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 py-1.5"
                  >
                    <span>
                      <strong>{m.userName}</strong> ({m.userEmail})
                    </span>
                    <span className="font-mono text-indigo-500">{m.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Audit Logs */}
        {auditLogs.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-xl font-bold">Audit Log</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="min-w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2">Action</th>
                    <th className="px-4 py-2">Actor</th>
                    <th className="px-4 py-2">Resource</th>
                    <th className="px-4 py-2">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {auditLogs.slice(0, 20).map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2 font-mono">{log.action}</td>
                      <td className="px-4 py-2">{log.actorName ?? log.actorUserId}</td>
                      <td className="px-4 py-2">
                        {log.resourceType}:{log.resourceId}
                      </td>
                      <td className="px-4 py-2 text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
