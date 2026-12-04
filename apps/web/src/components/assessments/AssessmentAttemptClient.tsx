'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flag,
  Loader2,
  Send,
} from 'lucide-react';
import {
  AssessmentAnswerRecord,
  AssessmentAttemptPublic,
  AssessmentQuestionPublic,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';

export function AssessmentAttemptClient({
  slug,
  attemptId,
}: {
  slug: string;
  attemptId?: string;
}) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<AssessmentAttemptPublic | null>(null);
  const [questions, setQuestions] = useState<AssessmentQuestionPublic[]>([]);
  const [answers, setAnswers] = useState<Record<string, AssessmentAnswerRecord>>(
    {}
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/assessments/attempts/${attempt.id}/submit`,
        { method: 'POST' }
      );
      const data = (await res.json()) as {
        error?: string;
        result?: { attemptId: string };
      };
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Submission failed.');
      }
      router.push(`/assessments/${slug}/result/${attempt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit attempt.');
      setSubmitting(false);
    }
  }, [attempt, router, slug, submitting]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!attemptId) {
        setError('Missing attempt ID. Start the assessment from its detail page.');
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`/api/assessments/attempts/${attemptId}`);
        const data = (await res.json()) as {
          error?: string;
          attempt?: AssessmentAttemptPublic;
          questions?: AssessmentQuestionPublic[];
        };
        if (!res.ok || !data.attempt) {
          throw new Error(data.error || 'Failed to load assessment attempt.');
        }
        if (!active) return;

        if (data.attempt.status !== 'IN_PROGRESS') {
          router.replace(`/assessments/${slug}/result/${data.attempt.id}`);
          return;
        }

        setAttempt(data.attempt);
        setQuestions(data.questions ?? []);
        setAnswers(data.attempt.answers ?? {});
        setRemainingSec(data.attempt.remainingSeconds);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load attempt.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [attemptId, router, slug]);

  // Client display countdown synced to server deadline; auto-submits on 0
  useEffect(() => {
    if (!attempt || attempt.status !== 'IN_PROGRESS') return;
    const timer = setInterval(() => {
      const diff = Math.max(
        0,
        Math.floor(
          (new Date(attempt.deadlineAt).getTime() - Date.now()) / 1000
        )
      );
      setRemainingSec(diff);
      if (diff === 0) {
        clearInterval(timer);
        void handleSubmit();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, handleSubmit]);

  const updateAnswer = async (
    questionId: string,
    patch: Partial<AssessmentAnswerRecord>
  ) => {
    if (!attempt) return;
    const prev = answers[questionId] ?? {
      questionId,
      selectedOptionId: null,
      markedForReview: false,
    };
    const next: AssessmentAnswerRecord = { ...prev, ...patch };
    setAnswers((all) => ({ ...all, [questionId]: next }));

    try {
      await fetch(`/api/assessments/attempts/${attempt.id}/answers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId,
          selectedOptionId: next.selectedOptionId,
          markedForReview: next.markedForReview,
          codeSubmission: next.codeSubmission,
          codeLanguage: next.codeLanguage,
        }),
      });
    } catch {
      // ignore transient autosave failure
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <PublicHeader />
        <main className="flex-1 flex items-center justify-center p-10">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </main>
      </div>
    );
  }

  if (error || !attempt || questions.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <PublicHeader />
        <main className="flex-1 mx-auto max-w-xl w-full px-4 py-12 space-y-4">
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-600 dark:text-rose-300 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error || 'No questions available for this attempt.'}</span>
          </div>
          <Link
            href={`/assessments/${slug}`}
            className="inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Assessment
          </Link>
        </main>
      </div>
    );
  }

  const currentQ = questions[currentIdx];
  const currentAns = answers[currentQ.id];
  const answeredCount = questions.filter(
    (q) =>
      Boolean(answers[q.id]?.selectedOptionId) ||
      Boolean(answers[q.id]?.codeSubmission?.trim())
  ).length;

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      {/* Assessment Top Status Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-sm font-bold text-slate-900 dark:text-white">
              {attempt.assessmentTitle}
            </h1>
            <div className="text-xs text-slate-500">
              {answeredCount} of {questions.length} answered
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              aria-label="Remaining time"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-sm font-bold ${
                remainingSec <= 60
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formattedTime}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Assessment</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-8 grid gap-6 lg:grid-cols-4">
        {/* Question Navigator */}
        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 h-fit space-y-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Questions ({questions.length})
          </div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const ans = answers[q.id];
              const isAnswered =
                Boolean(ans?.selectedOptionId) ||
                Boolean(ans?.codeSubmission?.trim());
              const isMarked = Boolean(ans?.markedForReview);
              const isActive = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`relative h-9 rounded-lg text-xs font-bold border transition ${
                    isActive
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : isMarked
                      ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                      : isAnswered
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Question */}
        <section className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Question {currentIdx + 1} of {questions.length} ·{' '}
              {currentQ.marks} {currentQ.marks === 1 ? 'mark' : 'marks'}
            </div>
            <button
              type="button"
              onClick={() =>
                void updateAnswer(currentQ.id, {
                  markedForReview: !currentAns?.markedForReview,
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                currentAns?.markedForReview
                  ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>
                {currentAns?.markedForReview
                  ? 'Marked for Review'
                  : 'Mark for Review'}
              </span>
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {currentQ.title}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {currentQ.prompt}
            </p>
          </div>

          {currentQ.type === 'MCQ' && currentQ.options && (
            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const selected = currentAns?.selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      void updateAnswer(currentQ.id, {
                        selectedOptionId: opt.id,
                      })
                    }
                    className={`w-full flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                      selected
                        ? 'border-indigo-600 bg-indigo-500/10 font-semibold text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                        selected
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-400'
                      }`}
                    >
                      {selected ? <CheckCircle2 className="h-3.5 w-3.5" /> : opt.id.toUpperCase()}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.type === 'CODING' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-500">
                  Solution Language:
                </label>
                <select
                  aria-label="Coding question language"
                  value={currentAns?.codeLanguage ?? 'python'}
                  onChange={(e) =>
                    void updateAnswer(currentQ.id, {
                      codeLanguage: e.target.value as 'python' | 'javascript',
                    })
                  }
                  className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs"
                >
                  <option value="python">Python</option>
                  <option value="javascript">JavaScript</option>
                </select>
              </div>
              <textarea
                aria-label="Coding answer"
                rows={10}
                value={currentAns?.codeSubmission ?? ''}
                onChange={(e) =>
                  void updateAnswer(currentQ.id, {
                    codeSubmission: e.target.value,
                    codeLanguage: currentAns?.codeLanguage ?? 'python',
                  })
                }
                placeholder="Write your function implementation here..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500"
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Review &amp; Submit
              </button>
            )}
          </div>
        </section>
      </main>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm assessment submission"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-bold">Submit Assessment?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You have answered {answeredCount} of {questions.length} questions.
              Once submitted, answers cannot be modified.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold"
              >
                Continue Editing
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Confirm Submit</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
