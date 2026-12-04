'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  History,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  Star,
  XCircle,
} from 'lucide-react';
import {
  EntitlementDecision,
  ExecuteResponse,
  LANGUAGE_REGISTRY,
  LanguageId,
  NormalizedVerdict,
  SanitizedProblemDetail,
  SubmissionRecord,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

interface ProblemWorkspaceClientProps {
  problem: SanitizedProblemDetail;
  entitlement: EntitlementDecision;
  adjacent: {
    prev: { slug: string; title: string; number: number } | null;
    next: { slug: string; title: string; number: number } | null;
  };
}

const VERDICT_COLORS: Record<NormalizedVerdict, string> = {
  ACCEPTED: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
  WRONG_ANSWER: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
  COMPILATION_ERROR: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  RUNTIME_ERROR: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
  TIME_LIMIT_EXCEEDED: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  MEMORY_LIMIT_EXCEEDED: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30',
  INTERNAL_ERROR: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
  PENDING: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/30',
};

export function ProblemWorkspaceClient({
  problem,
  entitlement,
  adjacent,
}: ProblemWorkspaceClientProps) {
  const defaultLang = problem.supportedLanguages[0] ?? 'python';
  const [language, setLanguage] = useState<LanguageId>(defaultLang);
  const [codeByLang, setCodeByLang] = useState<Partial<Record<LanguageId, string>>>(
    () => ({ ...problem.starterCode })
  );
  const [customInput, setCustomInput] = useState(
    problem.examples[0]?.input ?? ''
  );

  const [leftTab, setLeftTab] = useState<
    'description' | 'hints' | 'submissions' | 'editorial'
  >('description');
  const [mobilePane, setMobilePane] = useState<'problem' | 'editor'>('problem');
  const [bottomTab, setBottomTab] = useState<'results' | 'input' | 'output'>(
    'results'
  );

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<ExecuteResponse | null>(null);
  const [lastSubmission, setLastSubmission] = useState<SubmissionRecord | null>(
    null
  );
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);

  const currentCode =
    codeByLang[language] ?? problem.starterCode[language] ?? '';

  useEffect(() => {
    let active = true;
    fetch(`/api/practice/submissions?problemId=${problem.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { submissions?: SubmissionRecord[] } | null) => {
        if (active && data?.submissions) setSubmissions(data.submissions);
      })
      .catch(() => {});

    fetch('/api/practice/bookmarks')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { bookmarks?: string[] } | null) => {
        if (active && data?.bookmarks) {
          setIsBookmarked(data.bookmarks.includes(problem.id));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [problem.id]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard failures in headless env
    }
  };

  const handleToggleBookmark = async () => {
    const next = !isBookmarked;
    setIsBookmarked(next);
    try {
      await fetch(
        next ? '/api/practice/bookmarks' : `/api/practice/bookmarks/${problem.id}`,
        {
          method: next ? 'POST' : 'DELETE',
          headers: next ? { 'Content-Type': 'application/json' } : undefined,
          body: next ? JSON.stringify({ problemId: problem.id }) : undefined,
        }
      );
    } catch {
      // ignore
    }
  };

  const handleRun = async () => {
    if (isRunning || isSubmitting) return;
    setIsRunning(true);
    setErrorMsg(null);
    setBottomTab('output');
    try {
      const res = await fetch('/api/practice/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          sourceCode: currentCode,
          customInput,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        result?: ExecuteResponse;
      };
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Execution failed');
      }
      setRunResult(data.result);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Run failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (isRunning || isSubmitting) return;
    setIsSubmitting(true);
    setErrorMsg(null);
    setBottomTab('results');
    try {
      const res = await fetch('/api/practice/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemSlug: problem.slug,
          language,
          sourceCode: currentCode,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        submission?: SubmissionRecord;
      };
      if (!res.ok || !data.submission) {
        throw new Error(data.error || 'Submission failed');
      }
      setLastSubmission(data.submission);
      setSubmissions((prev) => [data.submission!, ...prev]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submit failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setCodeByLang((prev) => ({
      ...prev,
      [language]: problem.starterCode[language] ?? '',
    }));
    setRunResult(null);
    setErrorMsg(null);
  };

  if (!entitlement.allowed) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <PublicHeader />
        <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-12 space-y-6">
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Coding Challenges</span>
          </Link>

          <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-8 space-y-5">
            <div className="flex items-center gap-2">
              <AccessBadge accessLevel={entitlement.accessLevel} />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                #{problem.number} · {problem.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold">
              <Lock className="h-5 w-5" />
              <span>Protected PRO Coding Challenge</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {problem.number}. {problem.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {problem.statement}
            </p>
            <div className="flex flex-wrap gap-2">
              {problem.topics.map((t) => (
                <span
                  key={t}
                  className="rounded bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs"
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/practice"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <span>Browse Free Challenges</span>
              </Link>
              <Link
                href="/pro"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold"
              >
                <span>Explore CodeOrbit PRO</span>
              </Link>
            </div>
          </section>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const langConfig = LANGUAGE_REGISTRY[language];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      {/* Top Problem Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-2.5">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link
              href="/practice"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-500"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Problems</span>
            </Link>
            <span className="text-slate-400">/</span>
            <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {problem.number}. {problem.title}
            </h1>
            <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
              {problem.difficulty}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleToggleBookmark()}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium"
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  isBookmarked ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                }`}
              />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
            </button>
            {adjacent.prev && (
              <Link
                href={`/practice/${adjacent.prev.slug}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium hover:border-indigo-500"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Prev</span>
              </Link>
            )}
            {adjacent.next && (
              <Link
                href={`/practice/${adjacent.next.slug}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium hover:border-indigo-500"
              >
                <span>Next</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('problem')}
          className={`flex-1 py-2.5 text-xs font-semibold ${
            mobilePane === 'problem'
              ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500'
          }`}
        >
          Problem Description
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('editor')}
          className={`flex-1 py-2.5 text-xs font-semibold ${
            mobilePane === 'editor'
              ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500'
          }`}
        >
          Code &amp; Test Results
        </button>
      </div>

      {/* Split Workspace */}
      <div className="flex-1 mx-auto w-full max-w-[1600px] grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Left Pane: Description / Hints / Submissions / Editorial */}
        <section
          className={`p-5 overflow-y-auto space-y-5 ${
            mobilePane === 'problem' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800 pb-2">
            {(
              [
                { id: 'description', label: 'Description' },
                { id: 'hints', label: `Hints (${problem.hints.length})` },
                { id: 'submissions', label: `Submissions (${submissions.length})` },
                { id: 'editorial', label: 'Editorial' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLeftTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  leftTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {leftTab === 'description' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <AccessBadge accessLevel={entitlement.accessLevel} compact />
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{problem.estimatedMinutes} min</span>
                </span>
                <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-600 dark:text-slate-300">
                  Mode:{' '}
                  {problem.executionMode === 'FUNCTION'
                    ? 'Function'
                    : 'Standard I/O'}
                </span>
                {problem.topics.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-indigo-500/10 px-2 py-0.5 font-medium text-indigo-700 dark:text-indigo-300"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {problem.statement}
              </p>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
                  <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Input Format
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    {problem.inputFormat}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
                  <div className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Output Format
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    {problem.outputFormat}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Examples
                </h2>
                {problem.examples.map((ex, idx) => (
                  <div
                    key={ex.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-2.5 text-xs"
                  >
                    <div className="font-bold text-slate-700 dark:text-slate-200">
                      Example {idx + 1}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                          <span>Input</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(`${ex.id}-in`, ex.input)
                            }
                            aria-label={`Copy Example ${idx + 1} Input`}
                            className="inline-flex items-center gap-1 text-indigo-500 hover:underline"
                          >
                            {copiedId === `${ex.id}-in` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>
                              {copiedId === `${ex.id}-in` ? 'Copied' : 'Copy'}
                            </span>
                          </button>
                        </div>
                        <pre className="rounded bg-slate-950 p-2 font-mono text-slate-100 overflow-x-auto">
                          {ex.input}
                        </pre>
                      </div>
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                          <span>Output</span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleCopy(`${ex.id}-out`, ex.output)
                            }
                            aria-label={`Copy Example ${idx + 1} Output`}
                            className="inline-flex items-center gap-1 text-indigo-500 hover:underline"
                          >
                            {copiedId === `${ex.id}-out` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>
                              {copiedId === `${ex.id}-out` ? 'Copied' : 'Copy'}
                            </span>
                          </button>
                        </div>
                        <pre className="rounded bg-slate-950 p-2 font-mono text-slate-100 overflow-x-auto">
                          {ex.output}
                        </pre>
                      </div>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400">
                      <span className="font-semibold">Explanation:</span>{' '}
                      {ex.explanation}
                    </p>
                  </div>
                ))}
              </div>

              {problem.constraints.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                    Constraints
                  </h2>
                  <ul className="list-disc pl-5 space-y-1 text-xs font-mono text-slate-600 dark:text-slate-300">
                    {problem.constraints.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
                Test suite: {problem.visibleTestCount} visible +{' '}
                {problem.hiddenTestCount} hidden server-side test cases.
              </div>
            </div>
          )}

          {leftTab === 'hints' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Progressive Hints
                </h2>
                {revealedHints < problem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((n) => n + 1)}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Reveal Hint {revealedHints + 1}</span>
                  </button>
                )}
              </div>
              {revealedHints === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try solving the problem first, or reveal hints one at a time.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {problem.hints.slice(0, revealedHints).map((h, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <span className="font-bold text-amber-600 dark:text-amber-300">
                        Hint {idx + 1}:{' '}
                      </span>
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {leftTab === 'submissions' && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Your Submissions
              </h2>
              {submissions.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No submissions yet for this problem.
                </p>
              ) : (
                <ul className="space-y-2">
                  {submissions.map((sub) => (
                    <li
                      key={sub.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            VERDICT_COLORS[sub.verdict]
                          }`}
                        >
                          {sub.verdict}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {sub.passedTestCount}/{sub.totalTestCount} passed ·{' '}
                          {sub.language}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>{new Date(sub.createdAt).toLocaleString()}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setLanguage(sub.language);
                            setCodeByLang((prev) => ({
                              ...prev,
                              [sub.language]: sub.sourceCode,
                            }));
                          }}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-500 hover:underline"
                        >
                          <History className="h-3 w-3" />
                          <span>Load Code</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {leftTab === 'editorial' && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Approach &amp; Complexity Editorial
              </h2>
              {problem.editorialLocked || !problem.editorial ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-300">
                    <Lock className="h-4 w-4" />
                    <span>PRO Editorial Locked</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    Full editorial explanations for this problem require
                    CodeOrbit PRO.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {problem.editorial}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Pane: Monaco Editor + Run/Submit + Test Results */}
        <section
          className={`flex flex-col bg-slate-950 text-slate-100 ${
            mobilePane === 'editor' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Editor Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
            <div className="flex items-center gap-2">
              <select
                aria-label="Select programming language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageId)}
                className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-100 outline-none focus:border-indigo-500"
              >
                {problem.supportedLanguages.map((langId) => (
                  <option key={langId} value={langId}>
                    {LANGUAGE_REGISTRY[langId].displayName}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                {langConfig.runtimeVersion}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset code"
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => void handleRun()}
                disabled={isRunning || isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
              >
                {isRunning ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" />
                )}
                <span>{isRunning ? 'Running...' : 'Run Code'}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={isRunning || isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>{isSubmitting ? 'Judging...' : 'Submit Solution'}</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="min-h-[340px] flex-1">
            <Editor
              height="360px"
              language={langConfig.editorLanguage}
              value={currentCode}
              theme="vs-dark"
              onChange={(val) =>
                setCodeByLang((prev) => ({ ...prev, [language]: val ?? '' }))
              }
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 10, bottom: 10 },
                fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
              }}
              loading={
                <textarea
                  aria-label="Solution code editor"
                  value={currentCode}
                  onChange={(e) =>
                    setCodeByLang((prev) => ({
                      ...prev,
                      [language]: e.target.value,
                    }))
                  }
                  className="h-[360px] w-full resize-none bg-slate-950 p-3 font-mono text-xs text-slate-100 outline-none"
                />
              }
            />
          </div>

          {/* Bottom Console / Test Results */}
          <div className="border-t border-slate-800 bg-slate-900/90">
            <div className="flex items-center gap-1 border-b border-slate-800 px-3 py-1.5">
              {(
                [
                  { id: 'results', label: 'Test Results' },
                  { id: 'input', label: 'Custom Input' },
                  { id: 'output', label: 'Run Output' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBottomTab(tab.id)}
                  className={`rounded px-2.5 py-1 text-xs font-semibold ${
                    bottomTab === tab.id
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-3 min-h-[160px] max-h-[260px] overflow-y-auto text-xs font-mono">
              {errorMsg && (
                <div className="mb-2 rounded border border-rose-500/40 bg-rose-950/40 p-2.5 text-rose-200">
                  {errorMsg}
                </div>
              )}

              {bottomTab === 'input' && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] text-slate-400">
                    {problem.executionMode === 'FUNCTION'
                      ? 'JSON arguments array (e.g. [[1, 2, 3], 4])'
                      : 'Standard Input (stdin)'}
                  </label>
                  <textarea
                    aria-label="Custom test input"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    rows={4}
                    className="w-full rounded border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {bottomTab === 'output' && (
                <div>
                  {!runResult ? (
                    <div className="text-slate-400">
                      Click &quot;Run Code&quot; to test against custom or
                      example input.
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="text-[11px] text-slate-400">
                        Status:{' '}
                        <span className="font-semibold text-emerald-400">
                          {runResult.statusDescription}
                        </span>
                        {runResult.executionTimeMs !== null &&
                          ` (${runResult.executionTimeMs} ms)`}
                      </div>
                      {runResult.stdout && (
                        <pre className="whitespace-pre-wrap text-slate-100">
                          {runResult.stdout}
                        </pre>
                      )}
                      {runResult.compileOutput && (
                        <pre className="whitespace-pre-wrap text-rose-300">
                          {runResult.compileOutput}
                        </pre>
                      )}
                      {runResult.stderr && (
                        <pre className="whitespace-pre-wrap text-amber-300">
                          {runResult.stderr}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}

              {bottomTab === 'results' && (
                <div>
                  {!lastSubmission ? (
                    <div className="text-slate-400">
                      Submit your solution to evaluate all visible and hidden
                      test cases.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                            VERDICT_COLORS[lastSubmission.verdict]
                          }`}
                        >
                          {lastSubmission.verdict}
                        </span>
                        <span className="text-slate-300">
                          {lastSubmission.passedTestCount} /{' '}
                          {lastSubmission.totalTestCount} tests passed
                          {lastSubmission.executionTimeMs !== null &&
                            ` · ${lastSubmission.executionTimeMs} ms`}
                        </span>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2">
                        {lastSubmission.testResults.map((tc) => (
                          <div
                            key={tc.testCaseId}
                            className={`rounded border p-2 ${
                              tc.passed
                                ? 'border-emerald-500/30 bg-emerald-950/20'
                                : 'border-rose-500/30 bg-rose-950/20'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-slate-200">
                                Case {tc.order}{' '}
                                {tc.isHidden ? '(Hidden)' : '(Sample)'}
                              </span>
                              {tc.passed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-rose-400" />
                              )}
                            </div>
                            {!tc.isHidden && tc.expectedPreview !== undefined && (
                              <div className="mt-1 text-[11px] text-slate-300 space-y-0.5">
                                <div>Expected: {tc.expectedPreview}</div>
                                <div>Actual: {tc.actualPreview ?? ''}</div>
                              </div>
                            )}
                            {tc.errorMessage && (
                              <div className="mt-1 text-[11px] text-rose-300">
                                {tc.errorMessage}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
