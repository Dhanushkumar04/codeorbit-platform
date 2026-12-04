'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, FolderGit2 } from 'lucide-react';
import {
  GuidedProjectCatalogItem,
  ProjectSubmissionRecord,
  ProjectUserProgress,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function ProjectsDashboardClient({
  initialProjects,
}: {
  initialProjects: GuidedProjectCatalogItem[];
}) {
  const [projects, setProjects] =
    useState<GuidedProjectCatalogItem[]>(initialProjects);
  const [progressList, setProgressList] = useState<ProjectUserProgress[]>([]);
  const [submissions, setSubmissions] = useState<ProjectSubmissionRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetch('/api/guided-projects/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            projects?: GuidedProjectCatalogItem[];
            progressList?: ProjectUserProgress[];
            submissions?: ProjectSubmissionRecord[];
          } | null
        ) => {
          if (!active || !d) return;
          if (d.projects) setProjects(d.projects);
          if (d.progressList) setProgressList(d.progressList);
          if (d.submissions) setSubmissions(d.submissions);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const projectById = new Map(projects.map((p) => [p.id, p]));
  const completed = progressList.filter((p) => p.reviewStatus === 'COMPLETED');
  const inProgress = progressList.filter(
    (p) => p.reviewStatus !== 'COMPLETED'
  );
  const startedIds = new Set(progressList.map((p) => p.projectId));
  const recommended = projects
    .filter((p) => p.accessLevel === 'FREE' && !startedIds.has(p.id))
    .slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Projects Dashboard
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Track your active guided projects, milestone progress, and
              submissions.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <FolderGit2 className="h-4 w-4" />
            <span>Browse All Projects</span>
          </Link>
        </section>

        {/* KPIs */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Projects Started
            </div>
            <div className="mt-1 text-2xl font-extrabold">
              {progressList.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">
              In Progress
            </div>
            <div className="mt-1 text-2xl font-extrabold text-amber-500">
              {inProgress.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Completed
            </div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-500">
              {completed.length}
            </div>
          </div>
        </section>

        {/* Active & Completed */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="text-lg font-bold">Active &amp; Completed Projects</h2>
            {progressList.length === 0 ? (
              <p className="text-sm text-slate-500">
                You have not started any guided projects yet. Pick a beginner
                project to open its workspace.
              </p>
            ) : (
              <ul className="space-y-3">
                {progressList.map((prog) => {
                  const def = projectById.get(prog.projectId);
                  if (!def) return null;
                  return (
                    <li
                      key={prog.projectId}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-sm font-bold">
                        <span>{def.title}</span>
                        <span className="text-xs text-slate-500">
                          {prog.progressPercentage}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${prog.progressPercentage}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">
                          {prog.reviewStatus}
                        </span>
                        <Link
                          href={`/projects/${def.slug}/workspace`}
                          className="font-semibold text-indigo-500 hover:underline"
                        >
                          Open Workspace →
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="text-lg font-bold">Recent Submissions</h2>
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500">
                No project submissions yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {submissions.slice(0, 6).map((s) => {
                  const def = projectById.get(s.projectId);
                  return (
                    <li
                      key={s.id}
                      className="py-2.5 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-sm">
                          {def?.title ?? s.projectId}
                        </div>
                        <div className="text-slate-500">
                          {new Date(s.submittedAt).toLocaleString()}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-500">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{s.reviewStatus}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Recommended */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Recommended Next Projects</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.slug}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 hover:border-indigo-500"
              >
                <div className="text-xs font-semibold text-indigo-500">
                  {p.difficulty} · {p.language}
                </div>
                <div className="font-bold text-sm">{p.title}</div>
                <div className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <span>Start</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
