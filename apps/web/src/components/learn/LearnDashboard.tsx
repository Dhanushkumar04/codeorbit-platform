'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { TutorialLanguageId, TutorialTrack } from '@codeorbit/shared';
import {
  getLessonsForLanguage,
  searchTutorials,
} from '@/lib/tutorials/content';
import { useLearningProgressStore } from '@/features/learn/store/useLearningProgressStore';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

interface LearnDashboardProps {
  tracks: TutorialTrack[];
}

export function LearnDashboard({ tracks }: LearnDashboardProps) {
  const {
    completedLessonIds,
    recentLessons,
    resetProgress,
  } = useLearningProgressStore();

  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<TutorialLanguageId | 'all'>('all');

  const searchResults = useMemo(
    () => searchTutorials(query, langFilter),
    [query, langFilter]
  );

  const isSearching = query.trim().length > 0;
  const resumeTarget = recentLessons[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-12">
        {/* Intro & Search */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Programming Tutorials &amp; Learning Tracks
              </h1>
              <p className="text-slate-600 dark:text-slate-300">
                Learn programming step by step with structured chapters,
                runnable code examples, and local browser progress tracking.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/reference"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>Reference Docs</span>
              </Link>
              {resumeTarget && (
                <Link
                  href={`/learn/${resumeTarget.language}/${resumeTarget.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <span>Resume: {resumeTarget.title}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search tutorials"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons by title, keyword, or language (e.g. loops, lists, recursion)..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter tutorials by language"
              value={langFilter}
              onChange={(e) =>
                setLangFilter(e.target.value as TutorialLanguageId | 'all')
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="all">All Languages</option>
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Results */}
          {isSearching && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {searchResults.length} result(s) for &ldquo;{query.trim()}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-indigo-500 hover:underline"
                >
                  Clear search
                </button>
              </div>

              {searchResults.length === 0 ? (
                <p className="py-4 text-center text-sm text-slate-500">
                  No matching tutorials found. Try searching for &ldquo;variables&rdquo;,
                  &ldquo;loops&rdquo;, &ldquo;functions&rdquo;, or &ldquo;arrays&rdquo;.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {searchResults.slice(0, 12).map(({ lesson, trackName }) => (
                    <Link
                      key={lesson.id}
                      href={`/learn/${lesson.language}/${lesson.slug}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hover:border-indigo-500/50"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-indigo-500">
                          {trackName}
                        </span>
                        <span className="text-slate-400">{lesson.chapterTitle}</span>
                      </div>
                      <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                        {lesson.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                        {lesson.description}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Language Tracks */}
        <section aria-label="Programming Language Tracks">
          <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">
            Programming Language Tracks
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map((track) => {
              const lessons = getLessonsForLanguage(track.id);
              const completedCount = lessons.filter((l) =>
                completedLessonIds.includes(l.id)
              ).length;
              const pct =
                lessons.length > 0
                  ? Math.round((completedCount / lessons.length) * 100)
                  : 0;

              return (
                <div
                  key={track.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        {track.name}
                      </h3>
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {lessons.length} lessons
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {track.tagline}
                    </p>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          {completedCount} / {lessons.length} completed
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full bg-emerald-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2">
                    <Link
                      href={`/learn/${track.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Start {track.name}</span>
                    </Link>

                    <Link
                      href={`/compiler/${track.compilerLanguageId}`}
                      className="text-xs font-medium text-slate-500 hover:text-indigo-500"
                    >
                      Compiler →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recently Viewed / Getting Started */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Your Learning Activity (Browser Local)
            </h2>
            {(recentLessons.length > 0 || completedLessonIds.length > 0) && (
              <button
                type="button"
                onClick={resetProgress}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Local Progress</span>
              </button>
            )}
          </div>

          {recentLessons.length === 0 ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No lessons viewed yet. Start with{' '}
                <strong>Introduction to Python</strong> to begin tracking your
                progress locally in this browser.
              </p>
              <Link
                href="/learn/python/introduction"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <span>Start First Python Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recentLessons.map((item) => (
                <Link
                  key={item.id}
                  href={`/learn/${item.language}/${item.slug}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 hover:border-indigo-500/50"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase text-indigo-500">
                      {item.language}
                    </div>
                    <div className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                  </div>
                  {completedLessonIds.includes(item.id) ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
