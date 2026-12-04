'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { AssessmentResultDetail } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function AssessmentResultClient({
  slug,
  attemptId,
}: {
  slug: string;
  attemptId: string;
}) {
  const [result, setResult] = useState<AssessmentResultDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/assessments/attempts/${attemptId}/result`)
      .then(async (res) => {
        const data = (await res.json()) as {
          error?: string;
          result?: AssessmentResultDetail;
        };
        if (!res.ok || !data.result) {
          throw new Error(data.error || 'Result not found.');
        }
        return data.result;
      })
      .then((resData) => {
        if (active) setResult(resData);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load result.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attemptId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center p-10">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </main>
        <PublicFooter />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <PublicHeader />
        <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 space-y-4">
          <p className="text-rose-500 font-semibold">
            {error || 'Assessment result unavailable.'}
          </p>
          <Link
            href="/assessments"
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Assessments
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const mins = Math.floor(result.timeUsedSeconds / 60);
  const secs = result.timeUsedSeconds % 60;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/assessments"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Assessments</span>
          </Link>
          <Link
            href={`/assessments/${slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-indigo-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retake Assessment</span>
          </Link>
        </div>

        {/* Summary Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {result.assessmentTitle} — Results
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Submitted {new Date(result.submittedAt).toLocaleString()} ·
                Status: {result.status}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold ${
                result.passed
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>{result.passed ? 'Passed' : 'Needs Review'}</span>
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs font-semibold uppercase text-slate-500">
                Score
              </div>
              <div className="mt-1 text-2xl font-extrabold">
                {result.score} / {result.maxScore}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs font-semibold uppercase text-slate-500">
                Percentage
              </div>
              <div className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {result.percentage}%
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs font-semibold uppercase text-slate-500">
                Correct Answers
              </div>
              <div className="mt-1 text-2xl font-extrabold">
                {result.correctCount} / {result.totalQuestions}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs font-semibold uppercase text-slate-500">
                Time Used
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold">
                <Clock className="h-5 w-5 text-indigo-500" />
                <span>
                  {mins}m {secs}s
                </span>
              </div>
            </div>
          </div>

          {result.improvementAreas.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs">
              <span className="font-bold text-amber-700 dark:text-amber-300">
                Suggested Review Topics:{' '}
              </span>
              <span className="text-slate-700 dark:text-slate-300">
                {result.improvementAreas.join(', ')}
              </span>
            </div>
          )}
        </section>

        {/* Question-wise Review */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Question-Wise Review</h2>
          <div className="space-y-3">
            {result.questionReviews.map((qr, idx) => (
              <article
                key={qr.questionId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {qr.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-500" />
                    )}
                    <span>
                      {idx + 1}. {qr.title}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {qr.earnedMarks} / {qr.marks} marks
                  </span>
                </div>

                {qr.type === 'MCQ' ? (
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                    <div>
                      Your choice:{' '}
                      <span className="font-semibold">
                        {qr.selectedOptionId?.toUpperCase() ?? 'Unanswered'}
                      </span>{' '}
                      · Correct:{' '}
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {qr.correctOptionId?.toUpperCase()}
                      </span>
                    </div>
                    {qr.explanation && (
                      <p className="text-slate-500 dark:text-slate-400">
                        {qr.explanation}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Coding Verdict:{' '}
                    <span className="font-semibold">
                      {qr.codingVerdict ?? 'NOT_SUBMITTED'}
                    </span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
