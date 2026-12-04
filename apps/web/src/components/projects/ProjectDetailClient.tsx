'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  Lock,
  PlayCircle,
  Swords,
  Target,
} from 'lucide-react';
import {
  EntitlementDecision,
  GuidedProject,
  ProjectUserProgress,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

export function ProjectDetailClient({
  project,
  entitlement,
}: {
  project: GuidedProject;
  entitlement: EntitlementDecision;
}) {
  const router = useRouter();
  const [progress, setProgress] = useState<ProjectUserProgress | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/guided-projects/${project.slug}/progress`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { progress?: ProjectUserProgress | null } | null) => {
        if (active && data?.progress) setProgress(data.progress);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [project.slug]);

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);
    setError(null);
    try {
      const res = await fetch(`/api/guided-projects/${project.slug}/start`, {
        method: 'POST',
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not start project');
      }
      router.push(`/projects/${project.slug}/workspace`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start project.');
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Guided Projects</span>
          </Link>
        </div>

        <section className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                {project.category}
              </span>
              <AccessBadge accessLevel={entitlement.accessLevel} />
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs">
                {project.difficulty}
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {project.title}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {project.overview}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-500" />
                <span>{project.estimatedHours} hours estimated</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-indigo-500" />
                <span>{project.milestones.length} milestones</span>
              </span>
            </div>

            {/* Outcomes & Prerequisites */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Target className="h-4 w-4 text-indigo-500" />
                  <span>Learning Outcomes</span>
                </h2>
                <ul className="list-disc pl-4 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {project.learningOutcomes.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Prerequisites
                  </h2>
                  <ul className="mt-2 list-disc pl-4 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {project.prerequisites.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Technologies
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.technologies.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-xs"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step-by-step instructions & Bonus */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <h2 className="text-lg font-bold">Implementation Roadmap</h2>
              <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                {project.instructions.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>

              {project.bonusChallenges.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Optional Bonus Challenges
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {project.bonusChallenges.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Milestones Preview */}
            <div className="space-y-3">
              <h2 className="text-xl font-bold">
                Project Milestones ({project.milestones.length})
              </h2>
              <div className="space-y-3">
                {project.milestones.map((m) => {
                  const done =
                    progress?.completedMilestoneIds.includes(m.id) ?? false;
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          {done && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          )}
                          <span>
                            {m.order}. {m.title}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {m.description}
                        </p>
                      </div>
                      <span className="shrink-0 rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px]">
                        {m.verificationType === 'WORKSPACE_CHECK'
                          ? 'Auto Check'
                          : 'Self-Reported'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-6 h-fit space-y-5">
            {progress && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Progress ({progress.reviewStatus})</span>
                  <span>{progress.progressPercentage}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${progress.progressPercentage}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
                {error}
              </div>
            )}

            {!entitlement.allowed ? (
              <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-300">
                  <Lock className="h-4 w-4" />
                  <span>CodeOrbit PRO Required</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {entitlement.reason}
                </p>
                <Link
                  href="/pro"
                  className="inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Explore CodeOrbit PRO
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => void handleStart()}
                  disabled={starting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {starting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <PlayCircle className="h-4 w-4" />
                  )}
                  <span>
                    {progress ? 'Open Workspace' : 'Start Project'}
                  </span>
                </button>

                {progress && (
                  <Link
                    href={`/projects/${project.slug}/submission`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-xs font-semibold hover:border-indigo-500"
                  >
                    <span>Submit Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            )}

            {/* Related Links */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <div className="font-bold uppercase tracking-wider text-slate-500">
                Related Resources
              </div>
              {project.relatedTutorialHref && (
                <Link
                  href={project.relatedTutorialHref}
                  className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Related Tutorial</span>
                </Link>
              )}
              {project.relatedReferenceHref && (
                <Link
                  href={project.relatedReferenceHref}
                  className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Reference Documentation</span>
                </Link>
              )}
              {project.relatedPracticeSlug && (
                <Link
                  href={`/practice/${project.relatedPracticeSlug}`}
                  className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <Swords className="h-3.5 w-3.5" />
                  <span>Related Coding Challenge</span>
                </Link>
              )}
            </div>
          </aside>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
