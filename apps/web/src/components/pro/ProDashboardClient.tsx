'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  Layers,
  PlayCircle,
  Terminal,
} from 'lucide-react';
import { CourseCatalogItem, LearningPathCatalogItem } from '@codeorbit/shared';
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

interface ProDashboardClientProps {
  paths: LearningPathCatalogItem[];
  courses: CourseCatalogItem[];
  pathCourseMap: Record<string, CourseCatalogItem[]>;
}

export function ProDashboardClient({
  paths,
  courses,
  pathCourseMap,
}: ProDashboardClientProps) {
  const { courses: progressByCourse, hydrateFromServer } = useProProgressStore();

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  const stats = useMemo(() => {
    const startedCourses = courses.filter((c) => Boolean(progressByCourse[c.id]));
    let completedLessons = 0;
    let completedCourses = 0;

    for (const c of startedCourses) {
      const done = progressByCourse[c.id]?.completedLessonIds.length ?? 0;
      completedLessons += done;
      if (c.lessonCount > 0 && done >= c.lessonCount) {
        completedCourses += 1;
      }
    }

    const recentCourses = [...startedCourses].sort((a, b) => {
      const timeA = progressByCourse[a.id]?.lastAccessedAt ?? '';
      const timeB = progressByCourse[b.id]?.lastAccessedAt ?? '';
      return timeB.localeCompare(timeA);
    });

    const activePaths = paths.filter((p) => {
      const pathCourses = pathCourseMap[p.id] ?? [];
      return pathCourses.some((c) => Boolean(progressByCourse[c.id]));
    });

    return {
      startedCoursesCount: startedCourses.length,
      completedCourses,
      completedLessons,
      recentCourses,
      activePaths: activePaths.length > 0 ? activePaths : paths.slice(0, 3),
    };
  }, [courses, paths, pathCourseMap, progressByCourse]);

  const recommendedCourses = useMemo(
    () =>
      courses
        .filter((c) => c.recommended || c.contentStatus === 'COMPLETE')
        .slice(0, 6),
    [courses]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-12">
        {/* Welcome / Overview */}
        <section className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex items-center gap-2">
              <ProBrandBadge label="CodeOrbit PRO" />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Local Browser Progress Persistence
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              PRO Learning Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Track your structured learning paths, continue active courses, and
              practice with interactive code examples.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/pro/paths"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Learning Paths</span>
            </Link>
            <Link
              href="/pro/courses"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <BookOpen className="h-4 w-4" />
              <span>Browse PRO Courses</span>
            </Link>
          </div>
        </section>

        {/* Overview KPIs */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Learning Paths
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {paths.length} Tracks
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Guided multi-course roadmaps
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Courses
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats.startedCoursesCount}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {stats.completedCourses} completed
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Lessons Completed
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats.completedLessons}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Saved locally across refreshes
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Catalog Coverage
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
              {courses.length} Courses
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              3 complete courses (48 lessons)
            </p>
          </div>
        </section>

        {/* Continue Learning */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Continue Learning
          </h2>
          {stats.recentCourses.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Start with Python Fundamentals
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  16 interactive lessons across 4 modules—free and ready to run
                  in your browser.
                </p>
              </div>
              <Link
                href="/pro/courses/python-fundamentals"
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <PlayCircle className="h-4 w-4" />
                <span>Start Python Fundamentals</span>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stats.recentCourses.slice(0, 3).map((course) => {
                const record = progressByCourse[course.id];
                const done = record?.completedLessonIds.length ?? 0;
                const pct = getCoursePercentage(done, course.lessonCount);
                const resumeHref = record?.lastAccessedLessonSlug
                  ? `/pro/courses/${course.slug}/learn?lesson=${record.lastAccessedLessonSlug}`
                  : `/pro/courses/${course.slug}`;

                return (
                  <div
                    key={course.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        {course.language}
                      </span>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {pct}%
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {course.title}
                    </h3>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Link
                      href={resumeHref}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <span>Resume Last Lesson</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Learning Paths */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              My Learning Paths
            </h2>
            <Link
              href="/pro/paths"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>View All Paths</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {stats.activePaths.map((path) => {
              const pathCourses = pathCourseMap[path.id] ?? [];
              let totalLessons = 0;
              let completedLessons = 0;
              for (const c of pathCourses) {
                totalLessons += c.lessonCount;
                completedLessons +=
                  progressByCourse[c.id]?.completedLessonIds.length ?? 0;
              }
              const pct = getCoursePercentage(completedLessons, totalLessons);

              return (
                <Link
                  key={path.id}
                  href={`/pro/paths/${path.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3 transition hover:border-indigo-500/50"
                >
                  <div className="flex items-center justify-between">
                    <Compass className="h-4 w-4 text-indigo-500" />
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {path.courseCount} courses
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {path.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {path.description}
                  </p>
                  <div className="space-y-1 pt-2">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Progress</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recommended Courses (Metadata-based) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Recommended Courses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selected by curriculum availability, beginner friendliness, and
                core language tracks.
              </p>
            </div>
            <Link
              href="/pro/courses"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              <span>All Courses</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recommendedCourses.map((course) => (
              <Link
                key={course.id}
                href={`/pro/courses/${course.slug}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 transition hover:border-indigo-500/50 space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                      {course.language}
                    </span>
                    <AccessBadge accessLevel={course.effectiveAccess} compact />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {course.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <ContentStatusBadge status={course.contentStatus} />
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    Open →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Explore Learning Ecosystem */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Explore Learning Across CodeOrbit
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Link
              href="/pro/paths"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Learning Paths</span>
            </Link>
            <Link
              href="/pro/courses"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Premium Courses</span>
            </Link>
            <Link
              href="/learn"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <BookOpen className="h-4 w-4 text-indigo-500" />
              <span>Free Tutorials</span>
            </Link>
            <Link
              href="/reference"
              className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <BookMarked className="h-4 w-4 text-indigo-500" />
              <span>Reference Docs</span>
            </Link>
            <Link
              href="/practice"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>Coding Challenges</span>
            </Link>
            <Link
              href="/assessments"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <BookMarked className="h-4 w-4 text-indigo-500" />
              <span>Skill Assessments</span>
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <Layers className="h-4 w-4 text-indigo-500" />
              <span>Guided Projects</span>
            </Link>
            <Link
              href="/gamification"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <CheckCircle2 className="h-4 w-4 text-amber-500" />
              <span>XP &amp; Achievements</span>
            </Link>
            <Link
              href="/certificates"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <Compass className="h-4 w-4 text-emerald-500" />
              <span>Certificates</span>
            </Link>
            <Link
              href="/compiler/python"
              className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 text-sm font-medium hover:border-indigo-500"
            >
              <Terminal className="h-4 w-4 text-indigo-500" />
              <span>Online Compiler</span>
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
