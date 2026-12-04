'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  CircleDot,
  Clock,
  Layers,
  RotateCcw,
  Search,
  Star,
  X,
} from 'lucide-react';
import {
  LANGUAGE_REGISTRY,
  PracticeProgressSummary,
  ProblemCatalogItem,
  ProblemDifficulty,
  TopicSummary,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

interface PracticeCatalogClientProps {
  problems: ProblemCatalogItem[];
  topics: TopicSummary[];
  initialProgress: PracticeProgressSummary;
}

const DIFFICULTY_STYLES: Record<ProblemDifficulty, string> = {
  Easy: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  Medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  Hard: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
};

export function PracticeCatalogClient({
  problems,
  topics,
  initialProgress,
}: PracticeCatalogClientProps) {
  const [progress, setProgress] =
    useState<PracticeProgressSummary>(initialProgress);
  const [bookmarks, setBookmarks] = useState<string[]>(
    initialProgress.bookmarkedProblemIds
  );

  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'all' | ProblemDifficulty>('all');
  const [topicFilter, setTopicFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'solved' | 'attempted' | 'unsolved' | 'bookmarked'
  >('all');
  const [accessFilter, setAccessFilter] = useState<
    'all' | 'FREE' | 'PRO_PREVIEW' | 'PRO'
  >('all');
  const [modeFilter, setModeFilter] = useState<
    'all' | 'STDIN_STDOUT' | 'FUNCTION'
  >('all');
  const [sortBy, setSortBy] = useState<
    'id' | 'recommended' | 'difficulty' | 'recent' | 'status'
  >('id');

  useEffect(() => {
    let active = true;
    fetch('/api/practice/progress')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { progress?: PracticeProgressSummary } | null) => {
        if (active && data?.progress) {
          setProgress(data.progress);
          setBookmarks(data.progress.bookmarkedProblemIds);
        }
      })
      .catch(() => {
        // ignore background sync failures
      });
    return () => {
      active = false;
    };
  }, []);

  const solvedSet = useMemo(
    () => new Set(progress.solvedProblemIds),
    [progress.solvedProblemIds]
  );
  const attemptedSet = useMemo(
    () => new Set(progress.attemptedProblemIds),
    [progress.attemptedProblemIds]
  );
  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const toggleBookmark = async (problemId: string) => {
    const isBookmarked = bookmarkSet.has(problemId);
    setBookmarks((prev) =>
      isBookmarked
        ? prev.filter((id) => id !== problemId)
        : [...prev, problemId]
    );
    try {
      const res = await fetch(
        isBookmarked
          ? `/api/practice/bookmarks/${problemId}`
          : '/api/practice/bookmarks',
        {
          method: isBookmarked ? 'DELETE' : 'POST',
          headers: isBookmarked
            ? undefined
            : { 'Content-Type': 'application/json' },
          body: isBookmarked ? undefined : JSON.stringify({ problemId }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as { bookmarks?: string[] };
        if (Array.isArray(data.bookmarks)) {
          setBookmarks(data.bookmarks);
        }
      }
    } catch {
      // revert silently if network fails
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (q) {
        const hay = [
          p.id,
          String(p.number),
          p.title,
          ...p.topics,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (
        topicFilter !== 'all' &&
        !p.topics.some((t) => t.toLowerCase() === topicFilter.toLowerCase())
      ) {
        return false;
      }
      if (
        languageFilter !== 'all' &&
        !p.supportedLanguages.includes(languageFilter as never)
      ) {
        return false;
      }
      if (accessFilter !== 'all' && p.accessLevel !== accessFilter) return false;
      if (modeFilter !== 'all' && p.executionMode !== modeFilter) return false;

      if (statusFilter === 'solved' && !solvedSet.has(p.id)) return false;
      if (
        statusFilter === 'attempted' &&
        (!attemptedSet.has(p.id) || solvedSet.has(p.id))
      ) {
        return false;
      }
      if (statusFilter === 'unsolved' && solvedSet.has(p.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkSet.has(p.id)) return false;

      return true;
    });

    const diffOrder: Record<ProblemDifficulty, number> = {
      Easy: 1,
      Medium: 2,
      Hard: 3,
    };

    return [...list].sort((a, b) => {
      if (sortBy === 'difficulty') {
        return diffOrder[a.difficulty] - diffOrder[b.difficulty] || a.number - b.number;
      }
      if (sortBy === 'recent') return b.number - a.number;
      if (sortBy === 'status') {
        const rank = (id: string) =>
          solvedSet.has(id) ? 2 : attemptedSet.has(id) ? 1 : 0;
        return rank(a.id) - rank(b.id) || a.number - b.number;
      }
      if (sortBy === 'recommended') {
        const score = (p: ProblemCatalogItem) =>
          (p.accessLevel === 'FREE' ? 2 : 0) +
          (solvedSet.has(p.id) ? 0 : 3) +
          (p.difficulty === 'Easy' ? 1 : 0);
        return score(b) - score(a) || a.number - b.number;
      }
      return a.number - b.number;
    });
  }, [
    problems,
    query,
    difficulty,
    topicFilter,
    languageFilter,
    accessFilter,
    modeFilter,
    statusFilter,
    sortBy,
    solvedSet,
    attemptedSet,
    bookmarkSet,
  ]);

  const hasFilters =
    query.trim().length > 0 ||
    difficulty !== 'all' ||
    topicFilter !== 'all' ||
    languageFilter !== 'all' ||
    statusFilter !== 'all' ||
    accessFilter !== 'all' ||
    modeFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setDifficulty('all');
    setTopicFilter('all');
    setLanguageFilter('all');
    setStatusFilter('all');
    setAccessFilter('all');
    setModeFilter('all');
    setSortBy('id');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        {/* Header & Quick Nav */}
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Coding Challenges &amp; Practice
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Solve 100 curated programming problems across 10 languages with
              automated Judge0 test evaluation, submission history, and topic
              practice.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/practice/topics"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Topics</span>
            </Link>
            <Link
              href="/practice/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <BarChart3 className="h-4 w-4 text-indigo-500" />
              <span>Practice Dashboard</span>
            </Link>
            <Link
              href="/assessments"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <Award className="h-4 w-4" />
              <span>Assessments</span>
            </Link>
          </div>
        </section>

        {/* Summary KPI Strip (Inspired by Reference Images) */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Problems
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {progress.totalProblems}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              40 Easy · 40 Medium · 20 Hard
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Attempted
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
              {progress.attemptedCount}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {progress.totalSubmissions} total submissions
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Solved
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {progress.solvedCount}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {progress.totalProblems > 0
                ? `${Math.round((progress.solvedCount / progress.totalProblems) * 100)}% overall`
                : '0% overall'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                Easy
              </span>
              <span>
                {progress.easySolved}/{progress.easyTotal}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-amber-600 dark:text-amber-400 font-medium">
                Medium
              </span>
              <span>
                {progress.mediumSolved}/{progress.mediumTotal}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-rose-600 dark:text-rose-400 font-medium">
                Hard
              </span>
              <span>
                {progress.hardSolved}/{progress.hardTotal}
              </span>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section
          aria-label="Filter coding problems"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search problems"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problems by title, number, ID, or topic..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear problem search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'all' | ProblemDifficulty)
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Topics</option>
              {topics.map((t) => (
                <option key={t.slug} value={t.name}>
                  {t.name} ({t.totalProblems})
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by language"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Languages</option>
              {Object.values(LANGUAGE_REGISTRY).map((l) => (
                <option key={l.id} value={l.id}>
                  {l.displayName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by completion status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as
                    | 'all'
                    | 'solved'
                    | 'attempted'
                    | 'unsolved'
                    | 'bookmarked'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Status</option>
              <option value="solved">Solved</option>
              <option value="attempted">Attempted</option>
              <option value="unsolved">Unsolved</option>
              <option value="bookmarked">Bookmarked</option>
            </select>

            <select
              aria-label="Filter by access level"
              value={accessFilter}
              onChange={(e) =>
                setAccessFilter(
                  e.target.value as 'all' | 'FREE' | 'PRO_PREVIEW' | 'PRO'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Access</option>
              <option value="FREE">Free</option>
              <option value="PRO_PREVIEW">PRO Preview</option>
              <option value="PRO">PRO</option>
            </select>

            <select
              aria-label="Filter by execution mode"
              value={modeFilter}
              onChange={(e) =>
                setModeFilter(
                  e.target.value as 'all' | 'STDIN_STDOUT' | 'FUNCTION'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Modes</option>
              <option value="STDIN_STDOUT">Standard I/O</option>
              <option value="FUNCTION">Function Signature</option>
            </select>

            <select
              aria-label="Sort problems"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | 'id'
                    | 'recommended'
                    | 'difficulty'
                    | 'recent'
                    | 'status'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="id">Sort: Problem ID</option>
              <option value="recommended">Sort: Recommended</option>
              <option value="difficulty">Sort: Difficulty</option>
              <option value="recent">Sort: Recently Added</option>
              <option value="status">Sort: Completion Status</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filtered.length} of {problems.length} problems
          </div>
        </section>

        {/* Problem List */}
        {filtered.length === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No coding problems match your current filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset Filters</span>
            </button>
          </section>
        ) : (
          <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Problem</th>
                    <th className="px-4 py-3 hidden md:table-cell">Topics</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Access</th>
                    <th className="px-4 py-3 hidden lg:table-cell">Time</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filtered.map((p) => {
                    const isSolved = solvedSet.has(p.id);
                    const isAttempted = attemptedSet.has(p.id);
                    const isBookmarked = bookmarkSet.has(p.id);
                    return (
                      <tr
                        key={p.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-4 py-3.5 w-12">
                          {isSolved ? (
                            <CheckCircle2
                              aria-label="Solved"
                              className="h-4 w-4 text-emerald-500"
                            />
                          ) : isAttempted ? (
                            <CircleDot
                              aria-label="Attempted"
                              className="h-4 w-4 text-amber-500"
                            />
                          ) : (
                            <span
                              aria-label="Unsolved"
                              className="inline-block h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-700"
                            />
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <Link
                            href={`/practice/${p.slug}`}
                            className="font-semibold text-slate-900 dark:text-white hover:text-indigo-500"
                          >
                            {p.number}. {p.title}
                          </Link>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {p.supportedLanguages.length} languages ·{' '}
                            {p.executionMode === 'FUNCTION'
                              ? 'Function'
                              : 'Std I/O'}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 hidden md:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {p.topics.slice(0, 2).map((t) => (
                              <span
                                key={t}
                                className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              DIFFICULTY_STYLES[p.difficulty]
                            }`}
                          >
                            {p.difficulty}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 hidden sm:table-cell">
                          <AccessBadge accessLevel={p.effectiveAccess} compact />
                        </td>
                        <td className="px-4 py-3.5 hidden lg:table-cell text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{p.estimatedMinutes}m</span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => void toggleBookmark(p.id)}
                              aria-label={
                                isBookmarked
                                  ? `Remove bookmark for ${p.title}`
                                  : `Bookmark ${p.title}`
                              }
                              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-amber-500"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  isBookmarked
                                    ? 'fill-amber-400 text-amber-400'
                                    : ''
                                }`}
                              />
                            </button>
                            <Link
                              href={`/practice/${p.slug}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                            >
                              <span>Solve</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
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
