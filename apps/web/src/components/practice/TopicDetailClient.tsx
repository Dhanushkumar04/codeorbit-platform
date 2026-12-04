'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import {
  ProblemCatalogItem,
  ProblemDifficulty,
  TopicSummary,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

export function TopicDetailClient({
  topic,
  problems,
  solvedIds,
}: {
  topic: TopicSummary;
  problems: ProblemCatalogItem[];
  solvedIds: string[];
}) {
  const [difficulty, setDifficulty] = useState<'all' | ProblemDifficulty>('all');
  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);

  const filtered = useMemo(
    () =>
      difficulty === 'all'
        ? problems
        : problems.filter((p) => p.difficulty === difficulty),
    [problems, difficulty]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        <div>
          <Link
            href="/practice/topics"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Topics</span>
          </Link>
        </div>

        <section className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {topic.name}
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              {topic.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="rounded bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                Easy: {topic.easyCount}
              </span>
              <span className="rounded bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                Medium: {topic.mediumCount}
              </span>
              <span className="rounded bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-700 dark:text-rose-300">
                Hard: {topic.hardCount}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {topic.relatedTutorialHref && (
              <Link
                href={topic.relatedTutorialHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-indigo-500"
              >
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>Related Tutorial</span>
              </Link>
            )}
            {topic.relatedReferenceHref && (
              <Link
                href={topic.relatedReferenceHref}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold hover:border-indigo-500"
              >
                <BookMarked className="h-4 w-4 text-indigo-500" />
                <span>Reference Docs</span>
              </Link>
            )}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                difficulty === d
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
              }`}
            >
              {d === 'all' ? 'All Difficulties' : d}
            </button>
          ))}
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          {filtered.map((p) => {
            const solved = solvedSet.has(p.id);
            return (
              <article
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    {solved && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    )}
                    <Link
                      href={`/practice/${p.slug}`}
                      className="font-bold text-slate-900 dark:text-white hover:text-indigo-500 truncate"
                    >
                      {p.number}. {p.title}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5">
                      {p.difficulty}
                    </span>
                    <AccessBadge accessLevel={p.effectiveAccess} compact />
                    <span className="text-slate-500">{p.estimatedMinutes}m</span>
                  </div>
                </div>
                <Link
                  href={`/practice/${p.slug}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  <span>Solve</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
