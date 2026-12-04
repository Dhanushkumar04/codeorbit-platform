'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Loader2,
  Send,
  XCircle,
} from 'lucide-react';
import {
  GuidedProject,
  NewlyAwardedReward,
  ProjectSubmissionRecord,
  ProjectUserProgress,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function ProjectSubmissionClient({
  project,
}: {
  project: GuidedProject;
}) {
  const [progress, setProgress] = useState<ProjectUserProgress | null>(null);
  const [submissions, setSubmissions] = useState<ProjectSubmissionRecord[]>([]);
  const [description, setDescription] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reward, setReward] = useState<NewlyAwardedReward | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/guided-projects/${project.slug}/progress`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { progress?: ProjectUserProgress | null } | null) => {
        if (active && d?.progress) setProgress(d.progress);
      })
      .catch(() => {});

    fetch(`/api/guided-projects/${project.slug}/submissions`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { submissions?: ProjectSubmissionRecord[] } | null) => {
        if (active && d?.submissions) setSubmissions(d.submissions);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [project.slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    setReward(null);

    try {
      const res = await fetch(`/api/guided-projects/${project.slug}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, previewUrl }),
      });
      const data = (await res.json()) as {
        error?: string;
        submission?: ProjectSubmissionRecord;
        progress?: ProjectUserProgress;
        reward?: NewlyAwardedReward | null;
      };
      if (!res.ok || !data.submission) {
        throw new Error(data.error || 'Submission failed.');
      }
      setSubmissions((prev) => [data.submission!, ...prev]);
      if (data.progress) setProgress(data.progress);
      if (data.reward) setReward(data.reward);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/projects/${project.slug}/workspace`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Workspace</span>
          </Link>
          <Link
            href="/certificates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <Award className="h-4 w-4" />
            <span>View Certificates</span>
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-5">
          <div>
            <h1 className="text-2xl font-extrabold">{project.title} — Submit</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Your workspace files and completed milestones are checked
              deterministically on submission.
            </p>
          </div>

          {progress && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                Milestones:{' '}
                <strong>
                  {progress.completedMilestoneIds.length}/
                  {project.milestones.length}
                </strong>
              </span>
              <span>
                Status: <strong>{progress.reviewStatus}</strong>
              </span>
            </div>
          )}

          {reward && reward.xpAwarded > 0 && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300 space-y-1">
              <div className="font-bold">
                Project Completed! +{reward.xpAwarded} XP earned (Level{' '}
                {reward.newLevel})
              </div>
              {reward.unlockedAchievements.length > 0 && (
                <div className="text-xs">
                  Unlocked achievements:{' '}
                  {reward.unlockedAchievements.map((a) => a.name).join(', ')}
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-500">
              {error}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Implementation Summary
              </label>
              <textarea
                required
                minLength={10}
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Summarize what you built and any key edge cases you handled..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Optional Preview URL
              </label>
              <input
                type="url"
                value={previewUrl}
                onChange={(e) => setPreviewUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{submitting ? 'Submitting...' : 'Submit Project'}</span>
            </button>
          </form>
        </section>

        {/* Submission History */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold">
            Submission History ({submissions.length})
          </h2>
          {submissions.length === 0 ? (
            <p className="text-sm text-slate-500">No submissions yet.</p>
          ) : (
            <div className="space-y-3">
              {submissions.map((s) => (
                <article
                  key={s.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-bold ${
                        s.reviewStatus === 'COMPLETED'
                          ? 'text-emerald-500'
                          : 'text-amber-500'
                      }`}
                    >
                      {s.reviewStatus}
                    </span>
                    <span className="text-slate-500">
                      {new Date(s.submittedAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    {s.description}
                  </p>
                  <ul className="space-y-1 pt-1">
                    {s.checkResult.checks.map((c) => (
                      <li key={c.label} className="flex items-center gap-1.5">
                        {c.passed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-500" />
                        )}
                        <span>
                          {c.label}: {c.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
