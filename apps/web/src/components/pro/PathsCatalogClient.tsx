'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CourseCatalogItem,
  DurationBucket,
  LearningPathCatalogItem,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import {
  getCoursePercentage,
  useProProgressStore,
} from '@/features/pro/store/useProProgressStore';
import { AccessBadge, ProBrandBadge } from './AccessBadge';

interface PathsCatalogClientProps {
  paths: LearningPathCatalogItem[];
  pathCourseMap: Record<string, CourseCatalogItem[]>;
  filterOptions: {
    technologies: string[];
    categories: string[];
    difficulties: string[];
  };
}

export function PathsCatalogClient({
  paths,
  pathCourseMap,
  filterOptions,
}: PathsCatalogClientProps) {
  const { courses: progressByCourse, hydrateFromServer } = useProProgressStore();

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  const [query, setQuery] = useState('');
  const [techFilter, setTechFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState<DurationBucket>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'beginner' | 'duration'>(
    'recommended'
  );

  const filteredPaths = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = paths.filter((lp) => {
      const pathCourses = pathCourseMap[lp.id] ?? [];
      if (q) {
        const haystack = [
          lp.title,
          lp.description,
          lp.category,
          ...lp.skills,
          ...lp.technologies,
          ...pathCourses.map((c) => c.title),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (
        techFilter !== 'all' &&
        !lp.technologies.some((t) => t.toLowerCase() === techFilter.toLowerCase())
      ) {
        return false;
      }

      if (
        difficultyFilter !== 'all' &&
        lp.difficulty.toLowerCase() !== difficultyFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        categoryFilter !== 'all' &&
        lp.category.toLowerCase() !== categoryFilter.toLowerCase()
      ) {
        return false;
      }

      if (durationFilter === 'short' && lp.estimatedHours > 45) return false;
      if (
        durationFilter === 'medium' &&
        (lp.estimatedHours <= 45 || lp.estimatedHours > 55)
      ) {
        return false;
      }
      if (durationFilter === 'long' && lp.estimatedHours <= 55) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'duration' || sortBy === 'beginner') {
        return a.estimatedHours - b.estimatedHours;
      }
      const scoreA = (a.featured ? 10 : 0) + a.completeCourseCount;
      const scoreB = (b.featured ? 10 : 0) + b.completeCourseCount;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.title.localeCompare(b.title);
    });
  }, [
    paths,
    pathCourseMap,
    query,
    techFilter,
    difficultyFilter,
    categoryFilter,
    durationFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    techFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    categoryFilter !== 'all' ||
    durationFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setTechFilter('all');
    setDifficultyFilter('all');
    setCategoryFilter('all');
    setDurationFilter('all');
    setSortBy('recommended');
  };

  const getPathProgress = (path: LearningPathCatalogItem) => {
    const pathCourses = pathCourseMap[path.id] ?? [];
    let totalLessons = 0;
    let completedLessons = 0;
    for (const c of pathCourses) {
      totalLessons += c.lessonCount;
      completedLessons += progressByCourse[c.id]?.completedLessonIds.length ?? 0;
    }
    return {
      completedLessons,
      totalLessons,
      percentage: getCoursePercentage(completedLessons, totalLessons),
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-8">
        {/* Header */}
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2">
              <ProBrandBadge label="CodeOrbit PRO" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Guided Career &amp; Skill Journeys
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Learning Paths
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Follow structured multi-course roadmaps from foundational syntax to
              practical application development, with transparent course
              availability and lesson-level progress tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/pro"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Compass className="h-4 w-4 text-indigo-500" />
              <span>PRO Dashboard</span>
            </Link>
            <Link
              href="/pro/courses"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <BookOpen className="h-4 w-4" />
              <span>Browse Courses</span>
            </Link>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section
          aria-label="Filter learning paths"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search learning paths"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search paths by title, language, skill, or course..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear path search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by language"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">All Languages</option>
                {filterOptions.technologies.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">All Difficulties</option>
                {filterOptions.difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">All Categories</option>
                {filterOptions.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by duration"
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value as DurationBucket)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">Any Duration</option>
                <option value="short">Up to 45 hrs</option>
                <option value="medium">46 – 55 hrs</option>
                <option value="long">56+ hrs</option>
              </select>

              <select
                aria-label="Sort learning paths"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'recommended' | 'beginner' | 'duration'
                  )
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="beginner">Sort: Beginner-Friendly</option>
                <option value="duration">Sort: Duration</option>
              </select>

              {hasActiveFilters && (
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
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredPaths.length} of {paths.length} learning paths
          </div>
        </section>

        {/* Empty State */}
        {filteredPaths.length === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No learning paths match your current search or filters.
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Try clearing a language or duration filter to explore all 6 tracks.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset All Filters</span>
            </button>
          </section>
        ) : (
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredPaths.map((path) => {
              const progress = getPathProgress(path);
              return (
                <article
                  key={path.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <ProBrandBadge />
                        {path.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                            <Sparkles className="h-3 w-3" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>
                      <AccessBadge accessLevel={path.effectiveAccess} compact />
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                        <Link
                          href={`/pro/paths/${path.slug}`}
                          className="hover:text-indigo-500 focus:outline-none focus-visible:underline"
                        >
                          {path.title}
                        </Link>
                      </h2>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                        {path.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5 text-indigo-500" />
                        <span>{path.courseCount} courses</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-indigo-500" />
                        <span>{path.estimatedHours} hrs est.</span>
                      </span>
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-medium text-slate-700 dark:text-slate-300">
                        {path.difficulty}
                      </span>
                    </div>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-1.5">
                      {path.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Course sequence preview */}
                    <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <span>Course Sequence</span>
                        <span>
                          {path.completeCourseCount}/{path.courseCount} full
                        </span>
                      </div>
                      <ol className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                        {path.courseTitlesPreview.slice(0, 3).map((title, idx) => (
                          <li key={title} className="truncate">
                            {idx + 1}. {title}
                          </li>
                        ))}
                        {path.courseCount > 3 && (
                          <li className="text-[11px] text-slate-500">
                            +{path.courseCount - 3} more courses
                          </li>
                        )}
                      </ol>
                    </div>
                  </div>

                  {/* Progress & CTA */}
                  <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500 dark:text-slate-400">
                          Path Progress
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {progress.percentage}% ({progress.completedLessons}/
                          {progress.totalLessons} lessons)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/pro/paths/${path.slug}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      <span>Explore Path</span>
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
