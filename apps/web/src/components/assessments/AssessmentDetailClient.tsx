'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  Clock,
  HelpCircle,
  Loader2,
  Lock,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { AssessmentCatalogItem, EntitlementDecision } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

export function AssessmentDetailClient({
  assessment,
  entitlement,
}: {
  assessment: AssessmentCatalogItem;
  entitlement: EntitlementDecision;
}) {
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);
    setError(null);
    try {
      const res = await fetch(`/api/assessments/${assessment.slug}/attempts`, {
        method: 'POST',
      });
      const data = (await res.json()) as {
        error?: string;
        attempt?: { id: string };
      };
      if (!res.ok || !data.attempt) {
        throw new Error(data.error || 'Could not start assessment.');
      }
      router.push(
        `/assessments/${assessment.slug}/attempt?attemptId=${data.attempt.id}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start attempt.');
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div>
          <Link
            href="/assessments"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Assessments</span>
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              {assessment.assessmentType}
            </span>
            <AccessBadge accessLevel={entitlement.accessLevel} />
            <span className="rounded bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs">
              {assessment.difficulty}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {assessment.title}
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              {assessment.description}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <Clock className="h-4 w-4 text-indigo-500" />
                <span>Time Limit</span>
              </div>
              <div className="mt-1 text-lg font-bold">
                {assessment.durationMinutes} minutes
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <HelpCircle className="h-4 w-4 text-indigo-500" />
                <span>Questions</span>
              </div>
              <div className="mt-1 text-lg font-bold">
                {assessment.status === 'PUBLISHED'
                  ? assessment.questionCount
                  : 'Upcoming'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <Award className="h-4 w-4 text-emerald-500" />
                <span>Pass Threshold</span>
              </div>
              <div className="mt-1 text-lg font-bold">
                {assessment.passPercentage}%
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
              <ShieldCheck className="h-4 w-4 text-indigo-500" />
              <span>Assessment Rules</span>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Timer and deadline are enforced on the server; refreshing the
                page preserves your attempt and remaining time.
              </li>
              <li>
                Answers autosave as you navigate and can be marked for review
                before submission.
              </li>
              <li>
                Correct answers and explanations are revealed only after
                submission.
              </li>
            </ul>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          {!entitlement.allowed ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
                <Lock className="h-4 w-4" />
                <span>{entitlement.reason}</span>
              </div>
              <Link
                href="/pro"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Explore PRO
              </Link>
            </div>
          ) : assessment.status !== 'PUBLISHED' ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-slate-600 dark:text-slate-300">
              This assessment is currently scheduled for an upcoming release.
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void handleStart()}
              disabled={starting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {starting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="h-4 w-4" />
              )}
              <span>
                {starting ? 'Starting Attempt...' : 'Start Timed Assessment'}
              </span>
            </button>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
