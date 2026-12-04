'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  FolderGit2,
  Layers,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  GuidedProjectCatalogItem,
  ProjectDifficulty,
  ProjectUserProgress,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { AccessBadge } from '@/components/pro/AccessBadge';

export function ProjectsCatalogClient({
  initialProjects,
}: {
  initialProjects: GuidedProjectCatalogItem[];
}) {
  const [projects, setProjects] =
    useState<GuidedProjectCatalogItem[]>(initialProjects);
  const [progressList, setProgressList] = useState<ProjectUserProgress[]>([]);

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState('all');
  const [difficulty, setDifficulty] = useState<'all' | ProjectDifficulty>('all');
  const [category, setCategory] = useState('all');
  const [duration, setDuration] = useState<'all' | 'short' | 'medium' | 'long'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<
    'recommended' | 'difficulty' | 'popularity' | 'duration'
  >('recommended');

  useEffect(() => {
    let active = true;
    fetch('/api/guided-projects')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            projects?: GuidedProjectCatalogItem[];
            progressList?: ProjectUserProgress[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.projects) setProjects(data.projects);
          if (data.progressList) setProgressList(data.progressList);
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const progressMap = useMemo(
    () => new Map(progressList.map((p) => [p.projectId, p])),
    [progressList]
  );

  const languages = useMemo(
    () => Array.from(new Set(projects.map((p) => p.language))).sort(),
    [projects]
  );
  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category))).sort(),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (q) {
        const hay = [p.title, p.description, p.language, p.category, ...p.technologies]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (language !== 'all' && p.language !== language) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (category !== 'all' && p.category !== category) return false;
      if (duration === 'short' && p.estimatedHours > 3) return false;
      if (duration === 'medium' && (p.estimatedHours <= 3 || p.estimatedHours > 6))
        return false;
      if (duration === 'long' && p.estimatedHours <= 6) return false;
      return true;
    });

    const diffRank: Record<ProjectDifficulty, number> = {
      Beginner: 1,
      Intermediate: 2,
      Advanced: 3,
    };
    return [...list].sort((a, b) => {
      if (sortBy === 'difficulty') return diffRank[a.difficulty] - diffRank[b.difficulty];
      if (sortBy === 'duration') return a.estimatedHours - b.estimatedHours;
      if (sortBy === 'popularity') return b.startCount - a.startCount;
      const sA = (a.accessLevel === 'FREE' ? 2 : 0) + (a.difficulty === 'Beginner' ? 1 : 0);
      const sB = (b.accessLevel === 'FREE' ? 2 : 0) + (b.difficulty === 'Beginner' ? 1 : 0);
      return sB - sA || a.title.localeCompare(b.title);
    });
  }, [projects, query, language, difficulty, category, duration, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setLanguage('all');
    setDifficulty('all');
    setCategory('all');
    setDuration('all');
    setSortBy('recommended');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Guided Programming Projects
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Build real applications step by step inside CodeOrbit’s
              multi-file Playground workspace, complete milestones, and earn XP
              and certificates.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/projects/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-900"
            >
              <FolderGit2 className="h-4 w-4 text-indigo-500" />
              <span>Project Dashboard</span>
            </Link>
            <Link
              href="/gamification"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <span>XP &amp; Achievements</span>
            </Link>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search projects"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guided projects by title, technology, or category..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-10 pr-9 text-sm outline-none focus:border-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear project search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Languages</option>
              {languages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as 'all' | ProjectDifficulty)
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by duration"
              value={duration}
              onChange={(e) =>
                setDuration(
                  e.target.value as 'all' | 'short' | 'medium' | 'long'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              <option value="all">Any Duration</option>
              <option value="short">Up to 3 hrs</option>
              <option value="medium">4 – 6 hrs</option>
              <option value="long">7+ hrs</option>
            </select>

            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as
                    | 'recommended'
                    | 'difficulty'
                    | 'popularity'
                    | 'duration'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="difficulty">Sort: Difficulty</option>
              <option value="popularity">Sort: Most Started</option>
              <option value="duration">Sort: Duration</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
          <div className="text-xs text-slate-500">
            Showing {filtered.length} of {projects.length} guided projects
          </div>
        </section>

        {/* Grid */}
        {filtered.length === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <p className="font-semibold">
              No projects match your current filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Reset Filters
            </button>
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const prog = progressMap.get(p.id);
              const pct = prog?.progressPercentage ?? 0;
              return (
                <article
                  key={p.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                        {p.language}
                      </span>
                      <AccessBadge accessLevel={p.effectiveAccess} compact />
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      <Link
                        href={`/projects/${p.slug}`}
                        className="hover:text-indigo-500"
                      >
                        {p.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {p.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium">
                        {p.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{p.estimatedHours} hrs</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        <span>{p.milestoneCount} milestones</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded border border-slate-200 dark:border-slate-800 px-2 py-0.5 text-[11px]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                    {prog && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span>Status: {prog.reviewStatus}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <Link
                      href={`/projects/${p.slug}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      <span>{prog ? 'Continue Project' : 'View Project'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
