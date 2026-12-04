'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CourseCatalogItem, DurationBucket } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import {
  getCoursePercentage,
  useProProgressStore,
} from '@/features/pro/store/useProProgressStore';
import {
  AccessBadge,
  ContentStatusBadge,
  ProBrandBadge,
} from './AccessBadge';

interface CoursesCatalogClientProps {
  courses: CourseCatalogItem[];
  filterOptions: {
    languages: string[];
    categories: string[];
    difficulties: string[];
  };
}

export function CoursesCatalogClient({
  courses,
  filterOptions,
}: CoursesCatalogClientProps) {
  const { courses: progressByCourse, hydrateFromServer } = useProProgressStore();

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  const [query, setQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState<DurationBucket>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'complete' | 'preview'
  >('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'duration' | 'title'>(
    'relevance'
  );

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = courses.filter((c) => {
      if (q) {
        const haystack = [
          c.title,
          c.description,
          c.language,
          c.category,
          ...c.skills,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (
        languageFilter !== 'all' &&
        c.language.toLowerCase() !== languageFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        difficultyFilter !== 'all' &&
        c.difficulty.toLowerCase() !== difficultyFilter.toLowerCase()
      ) {
        return false;
      }

      if (
        categoryFilter !== 'all' &&
        c.category.toLowerCase() !== categoryFilter.toLowerCase()
      ) {
        return false;
      }

      if (durationFilter === 'short' && c.estimatedHours > 6) return false;
      if (
        durationFilter === 'medium' &&
        (c.estimatedHours <= 6 || c.estimatedHours > 12)
      ) {
        return false;
      }
      if (durationFilter === 'long' && c.estimatedHours <= 12) return false;

      if (availabilityFilter === 'complete' && c.contentStatus !== 'COMPLETE') {
        return false;
      }
      if (
        availabilityFilter === 'preview' &&
        c.contentStatus !== 'PREVIEW_ONLY'
      ) {
        return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'duration') {
        return a.estimatedHours - b.estimatedHours;
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      const scoreA =
        (a.contentStatus === 'COMPLETE' ? 4 : 0) +
        (a.featured ? 2 : 0) +
        (a.recommended ? 1 : 0);
      const scoreB =
        (b.contentStatus === 'COMPLETE' ? 4 : 0) +
        (b.featured ? 2 : 0) +
        (b.recommended ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.title.localeCompare(b.title);
    });
  }, [
    courses,
    query,
    languageFilter,
    difficultyFilter,
    categoryFilter,
    durationFilter,
    availabilityFilter,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    languageFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    categoryFilter !== 'all' ||
    durationFilter !== 'all' ||
    availabilityFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setLanguageFilter('all');
    setDifficultyFilter('all');
    setCategoryFilter('all');
    setDurationFilter('all');
    setAvailabilityFilter('all');
    setSortBy('relevance');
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
                Comprehensive Course Catalog
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Premium Courses
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Explore structured courses across Python, JavaScript, SQL, Web
              Development, C++, and Java. Start with fully implemented flagship
              courses or inspect upcoming curriculum outlines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/pro/paths"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Learning Paths</span>
            </Link>
            <Link
              href="/pro"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <span>PRO Dashboard</span>
            </Link>
          </div>
        </section>

        {/* Search & Filters */}
        <section
          aria-label="Search and filter courses"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search courses"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses by title, skill, language, or topic..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 py-2.5 pl-10 pr-9 text-sm text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear course search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by programming language"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="all">All Languages</option>
              {filterOptions.languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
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
              <option value="short">Short (up to 6 hrs)</option>
              <option value="medium">Medium (7 – 12 hrs)</option>
              <option value="long">Long (13+ hrs)</option>
            </select>

            <select
              aria-label="Filter by availability"
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(
                  e.target.value as 'all' | 'complete' | 'preview'
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="all">All Availability</option>
              <option value="complete">Full Course Available</option>
              <option value="preview">Curriculum Preview</option>
            </select>

            <select
              aria-label="Sort courses"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'relevance' | 'duration' | 'title')
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
            >
              <option value="relevance">Sort: Relevance</option>
              <option value="duration">Sort: Duration</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredCourses.length} of {courses.length} courses
          </div>
        </section>

        {/* Course Grid */}
        {filteredCourses.length === 0 ? (
          <section className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
              No courses matched your search or filter criteria.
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
          <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
              const record = progressByCourse[course.id];
              const completedCount = record?.completedLessonIds.length ?? 0;
              const pct = getCoursePercentage(completedCount, course.lessonCount);
              const isCompleted =
                course.lessonCount > 0 && completedCount >= course.lessonCount;

              return (
                <article
                  key={course.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 transition hover:border-indigo-500/50"
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                          {course.language}
                        </span>
                        {course.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                            <Sparkles className="h-3 w-3" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>
                      <AccessBadge accessLevel={course.effectiveAccess} compact />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        <Link
                          href={`/pro/courses/${course.slug}`}
                          className="hover:text-indigo-500"
                        >
                          {course.title}
                        </Link>
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-700 dark:text-slate-300">
                        {course.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{course.estimatedHours} hrs</span>
                      </span>
                      {course.moduleCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>
                            {course.moduleCount} modules · {course.lessonCount}{' '}
                            lessons
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <ContentStatusBadge status={course.contentStatus} />
                      {course.skills.slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    {course.lessonCount > 0 && (
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            {isCompleted && (
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                            )}
                            <span>
                              {isCompleted ? 'Completed' : 'Course Progress'}
                            </span>
                          </span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {pct}% ({completedCount}/{course.lessonCount})
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <Link
                      href={`/pro/courses/${course.slug}`}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      <span>
                        {completedCount > 0 && !isCompleted
                          ? 'Continue Course'
                          : 'View Course'}
                      </span>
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
