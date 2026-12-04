'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Star,
  Trash2,
} from 'lucide-react';
import {
  AttemptStatus,
  PracticeProgressSummary,
  ProblemCatalogItem,
  SubmissionRecord,
  TopicSummary,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

interface AttemptRowSummary {
  attemptId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  status: AttemptStatus;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
  passed: boolean | null;
  startedAt: string;
  submittedAt: string | null;
}

export function PracticeDashboardClient({
  allProblems,
  initialProgress,
  initialTopics,
  initialSubmissions,
  initialAttempts,
}: {
  allProblems: ProblemCatalogItem[];
  initialProgress: PracticeProgressSummary;
  initialTopics: TopicSummary[];
  initialSubmissions: SubmissionRecord[];
  initialAttempts: AttemptRowSummary[];
}) {
  const [progress, setProgress] =
    useState<PracticeProgressSummary>(initialProgress);
  const [topics, setTopics] = useState<TopicSummary[]>(initialTopics);
  const [submissions, setSubmissions] =
    useState<SubmissionRecord[]>(initialSubmissions);
  const [attempts, setAttempts] = useState<AttemptRowSummary[]>(initialAttempts);

  useEffect(() => {
    let active = true;
    fetch('/api/practice/progress')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            progress?: PracticeProgressSummary;
            topics?: TopicSummary[];
            recentSubmissions?: SubmissionRecord[];
            assessmentAttempts?: AttemptRowSummary[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.progress) setProgress(data.progress);
          if (data.topics) setTopics(data.topics);
          if (data.recentSubmissions) setSubmissions(data.recentSubmissions);
          if (data.assessmentAttempts) setAttempts(data.assessmentAttempts);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const bookmarkedProblems = allProblems.filter((p) =>
    progress.bookmarkedProblemIds.includes(p.id)
  );
  const recommendedNext = allProblems
    .filter(
      (p) =>
        p.accessLevel === 'FREE' &&
        !progress.solvedProblemIds.includes(p.id)
    )
    .slice(0, 4);

  const removeBookmark = async (problemId: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedProblemIds: prev.bookmarkedProblemIds.filter(
        (id) => id !== problemId
      ),
    }));
    try {
      await fetch(`/api/practice/bookmarks/${problemId}`, {
        method: 'DELETE',
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Practice &amp; Performance Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Real submission statistics, difficulty breakdown, bookmarks, and
              assessment history for your current browser session.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/practice"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <span>Solve Problems</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/assessments"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900"
            >
              <Award className="h-4 w-4 text-indigo-500" />
              <span>Assessments</span>
            </Link>
          </div>
        </section>

        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Problems Solved
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {progress.solvedCount} / {progress.totalProblems}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Attempted
            </div>
            <div className="mt-1.5 text-2xl font-extrabold">
              {progress.attemptedCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Acceptance Rate
            </div>
            <div className="mt-1.5 text-2xl font-extrabold">
              {progress.acceptanceRate}%
            </div>
            <div className="text-[11px] text-slate-500">
              {progress.acceptedSubmissions}/{progress.totalSubmissions} accepted
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Easy / Medium
            </div>
            <div className="mt-1.5 text-lg font-bold">
              {progress.easySolved}/{progress.easyTotal} ·{' '}
              {progress.mediumSolved}/{progress.mediumTotal}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
            <div className="text-xs font-semibold uppercase text-slate-500">
              Hard Solved
            </div>
            <div className="mt-1.5 text-2xl font-extrabold">
              {progress.hardSolved} / {progress.hardTotal}
            </div>
          </div>
        </section>

        {/* Bookmarks + Recommended */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span>Bookmarked Problems ({bookmarkedProblems.length})</span>
              </h2>
            </div>
            {bookmarkedProblems.length === 0 ? (
              <p className="text-sm text-slate-500">
                No bookmarked problems yet. Star any problem in the catalog to
                save it for later.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                {bookmarkedProblems.map((p) => (
                  <li
                    key={p.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-sm"
                  >
                    <Link
                      href={`/practice/${p.slug}`}
                      className="font-medium hover:text-indigo-500 truncate"
                    >
                      {p.number}. {p.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void removeBookmark(p.id)}
                      aria-label={`Remove bookmark ${p.title}`}
                      className="p-1 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="text-lg font-bold">Recommended Next Problems</h2>
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {recommendedNext.map((p) => (
                <li
                  key={p.id}
                  className="py-2.5 flex items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <Link
                      href={`/practice/${p.slug}`}
                      className="font-medium hover:text-indigo-500"
                    >
                      {p.number}. {p.title}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {p.difficulty} · {p.topics.slice(0, 2).join(', ')}
                    </div>
                  </div>
                  <Link
                    href={`/practice/${p.slug}`}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    Solve →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Recent Submissions & Assessment History */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="text-lg font-bold">Recent Submissions</h2>
            {submissions.length === 0 ? (
              <p className="text-sm text-slate-500">
                No code submissions recorded yet. Open any challenge and submit
                your first solution.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {submissions.map((s) => (
                  <li
                    key={s.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <Link
                        href={`/practice/${s.problemSlug}`}
                        className="font-semibold text-sm hover:text-indigo-500"
                      >
                        {s.problemTitle}
                      </Link>
                      <div className="text-slate-500">
                        {s.language} · {s.passedTestCount}/{s.totalTestCount}{' '}
                        tests
                      </div>
                    </div>
                    <span
                      className={`font-bold ${
                        s.verdict === 'ACCEPTED'
                          ? 'text-emerald-500'
                          : 'text-rose-500'
                      }`}
                    >
                      {s.verdict}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h2 className="text-lg font-bold">Assessment History</h2>
            {attempts.length === 0 ? (
              <p className="text-sm text-slate-500">
                No assessments attempted yet. Visit the{' '}
                <Link
                  href="/assessments"
                  className="text-indigo-500 hover:underline"
                >
                  Assessments catalog
                </Link>{' '}
                to take a timed quiz.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {attempts.map((a) => (
                  <li
                    key={a.attemptId}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-sm">
                        {a.assessmentTitle}
                      </div>
                      <div className="text-slate-500">
                        {a.status} ·{' '}
                        {new Date(a.startedAt).toLocaleDateString()}
                      </div>
                    </div>
                    {a.status !== 'IN_PROGRESS' ? (
                      <Link
                        href={`/assessments/${a.assessmentSlug}/result/${a.attemptId}`}
                        className="inline-flex items-center gap-1 font-semibold text-indigo-500 hover:underline"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{a.percentage ?? 0}%</span>
                      </Link>
                    ) : (
                      <Link
                        href={`/assessments/${a.assessmentSlug}/attempt?attemptId=${a.attemptId}`}
                        className="font-semibold text-amber-500 hover:underline"
                      >
                        Resume
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Topic Progress */}
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Topic-Wise Progress</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topics.slice(0, 8).map((t) => (
              <Link
                key={t.slug}
                href={`/practice/topics/${t.slug}`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 hover:border-indigo-500 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{t.name}</span>
                  <span>
                    {t.solvedCount}/{t.totalProblems}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${t.progressPercentage}%` }}
                  />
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
