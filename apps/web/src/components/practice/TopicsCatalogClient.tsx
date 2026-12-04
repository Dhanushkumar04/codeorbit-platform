'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { TopicSummary } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function TopicsCatalogClient({ topics }: { topics: TopicSummary[] }) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="space-y-2">
            <Link
              href="/practice"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Practice Catalog</span>
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Topic-Wise Practice
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Focus on specific algorithms and data structures with difficulty
              distributions and linked tutorials.
            </p>
          </div>
        </div>

        <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <article
              key={t.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 transition hover:border-indigo-500/50 space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    <Layers className="h-4 w-4" />
                    <span>{t.totalProblems} Problems</span>
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {t.solvedCount}/{t.totalProblems} solved
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  <Link
                    href={`/practice/topics/${t.slug}`}
                    className="hover:text-indigo-500"
                  >
                    {t.name}
                  </Link>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.description}
                </p>

                <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                    Easy: {t.easyCount}
                  </span>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-700 dark:text-amber-300">
                    Medium: {t.mediumCount}
                  </span>
                  <span className="rounded bg-rose-500/15 px-2 py-0.5 text-rose-700 dark:text-rose-300">
                    Hard: {t.hardCount}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${t.progressPercentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs">
                  {t.relatedTutorialHref ? (
                    <Link
                      href={t.relatedTutorialHref}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-indigo-500"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Tutorial</span>
                    </Link>
                  ) : (
                    <span />
                  )}
                  <Link
                    href={`/practice/topics/${t.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>Practice Topic</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
