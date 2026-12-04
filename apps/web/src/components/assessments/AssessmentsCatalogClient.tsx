'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Clock,
  HelpCircle,
  Search,
  X,
} from 'lucide-react';
import {
  AssessmentCatalogItem,
  AssessmentType,
  ProblemDifficulty,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

export function AssessmentsCatalogClient({
  assessments,
}: {
  assessments: AssessmentCatalogItem[];
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AssessmentType>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | ProblemDifficulty>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assessments.filter((a) => {
      if (q) {
        const hay = [a.title, a.description, ...a.topics].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (typeFilter !== 'all' && a.assessmentType !== typeFilter) return false;
      if (diffFilter !== 'all' && a.difficulty !== diffFilter) return false;
      return true;
    });
  }, [assessments, query, typeFilter, diffFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Skill Assessments &amp; Timed Quizzes
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Test your programming knowledge with server-timed multiple-choice
              and mixed coding assessments featuring automatic grading and
              question-wise review.
            </p>
          </div>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900"
          >
            <span>Coding Challenges</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* Filters */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search assessments"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search assessments by topic or language..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2 pl-9 pr-8 text-sm outline-none focus:border-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear assessment search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by assessment type"
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | AssessmentType)
            }
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Types</option>
            <option value="MCQ">Multiple Choice</option>
            <option value="MIXED">Mixed (MCQ + Coding)</option>
          </select>

          <select
            aria-label="Filter by assessment difficulty"
            value={diffFilter}
            onChange={(e) =>
              setDiffFilter(e.target.value as 'all' | ProblemDifficulty)
            }
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </section>

        {/* Grid */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <article
              key={a.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                    {a.assessmentType}
                  </span>
                  <AccessBadge accessLevel={a.effectiveAccess} compact />
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  <Link
                    href={`/assessments/${a.slug}`}
                    className="hover:text-indigo-500"
                  >
                    {a.title}
                  </Link>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {a.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{a.durationMinutes} min</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <HelpCircle className="h-3.5 w-3.5" />
                    <span>
                      {a.status === 'PUBLISHED'
                        ? `${a.questionCount} questions`
                        : 'Upcoming'}
                    </span>
                  </span>
                  <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5">
                    {a.difficulty}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {a.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[11px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <Link
                  href={`/assessments/${a.slug}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <Award className="h-4 w-4" />
                  <span>
                    {a.status === 'PUBLISHED'
                      ? 'Open Assessment'
                      : 'View Details'}
                  </span>
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
