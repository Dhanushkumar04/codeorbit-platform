'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Lock,
  PlayCircle,
  Target,
  Users,
} from 'lucide-react';
import {
  CourseCatalogItem,
  EntitlementDecision,
  LearningPathCatalogItem,
} from '@codeorbit/shared';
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

interface PathDetailClientProps {
  path: LearningPathCatalogItem;
  courses: CourseCatalogItem[];
  entitlement: EntitlementDecision;
}

export function PathDetailClient({
  path,
  courses,
  entitlement,
}: PathDetailClientProps) {
  const { courses: progressByCourse, hydrateFromServer } = useProProgressStore();

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  const pathStats = useMemo(() => {
    let totalLessons = 0;
    let completedLessons = 0;
    let completedCourses = 0;
    let nextCourse: CourseCatalogItem | null = null;
    let resumeHref: string | null = null;

    for (const course of courses) {
      totalLessons += course.lessonCount;
      const record = progressByCourse[course.id];
      const done = record?.completedLessonIds.length ?? 0;
      completedLessons += done;

      if (course.lessonCount > 0 && done >= course.lessonCount) {
        completedCourses += 1;
      } else if (!nextCourse && course.lessonCount > 0) {
        nextCourse = course;
        resumeHref = record?.lastAccessedLessonSlug
          ? `/pro/courses/${course.slug}/learn?lesson=${record.lastAccessedLessonSlug}`
          : `/pro/courses/${course.slug}`;
      }
    }

    if (!nextCourse && courses.length > 0) {
      nextCourse = courses[0];
      resumeHref = `/pro/courses/${courses[0].slug}`;
    }

    return {
      totalLessons,
      completedLessons,
      completedCourses,
      percentage: getCoursePercentage(completedLessons, totalLessons),
      nextCourse,
      resumeHref,
    };
  }, [courses, progressByCourse]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        {/* Back link */}
        <div>
          <Link
            href="/pro/paths"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Learning Paths</span>
          </Link>
        </div>

        {/* Overview + Progress Card */}
        <section className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <ProBrandBadge label="Learning Path" />
              <AccessBadge accessLevel={entitlement.accessLevel} />
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                {path.difficulty}
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {path.title}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {path.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-indigo-500" />
                <span>{path.courseCount} courses</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>{pathStats.totalLessons} implemented lessons</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-500" />
                <span>{path.estimatedHours} hours estimated</span>
              </span>
            </div>

            {/* Technologies & Skills */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Technologies Covered
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {path.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Skills Acquired
                </h2>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {path.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Objectives, Audience, Prerequisites */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <Target className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Learning Objectives</span>
                </h2>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {path.learningObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <Users className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Intended Audience</span>
                </h2>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {path.intendedAudience.map((aud) => (
                    <li key={aud}>{aud}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Prerequisites
                </h2>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                  {path.prerequisites.map((pre) => (
                    <li key={pre}>{pre}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Path Progress Sidebar Card */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-6 h-fit space-y-5">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Your Path Progress
              </h2>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {pathStats.percentage}%
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {pathStats.completedLessons} / {pathStats.totalLessons} lessons
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${pathStats.percentage}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3">
                <div className="text-slate-500 dark:text-slate-400">
                  Completed Courses
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {pathStats.completedCourses} / {path.courseCount}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3">
                <div className="text-slate-500 dark:text-slate-400">
                  Full Courses Ready
                </div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                  {path.completeCourseCount} / {path.courseCount}
                </div>
              </div>
            </div>

            {pathStats.nextCourse && pathStats.resumeHref && (
              <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Next Recommended Course
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {pathStats.nextCourse.title}
                </div>
                <Link
                  href={pathStats.resumeHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>
                    {pathStats.completedLessons > 0
                      ? 'Resume Learning'
                      : 'Start Recommended Course'}
                  </span>
                </Link>
              </div>
            )}

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {entitlement.reason} Progress is saved locally in your browser
              session.
            </p>
          </aside>
        </section>

        {/* Course Roadmap */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Course Roadmap
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Follow the ordered sequence from beginner foundations to
                advanced concepts.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {courses.map((course, idx) => {
              const record = progressByCourse[course.id];
              const completedCount = record?.completedLessonIds.length ?? 0;
              const pct = getCoursePercentage(completedCount, course.lessonCount);
              const isCompleted =
                course.lessonCount > 0 && completedCount >= course.lessonCount;

              return (
                <article
                  key={course.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        <Link
                          href={`/pro/courses/${course.slug}`}
                          className="hover:text-indigo-500"
                        >
                          {course.title}
                        </Link>
                      </h3>
                      <AccessBadge accessLevel={course.effectiveAccess} compact />
                      <ContentStatusBadge status={course.contentStatus} />
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {course.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span>{course.difficulty}</span>
                      <span>{course.estimatedHours} hrs est.</span>
                      <span>
                        {course.lessonCount > 0
                          ? `${course.lessonCount} lessons`
                          : 'Outline preview'}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Completed</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-stretch sm:items-end gap-2 min-w-[190px]">
                    {course.lessonCount > 0 && (
                      <div className="w-full space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                          <span>Progress</span>
                          <span>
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
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-500"
                    >
                      {course.effectiveAccess === 'PRO_LOCKED' && (
                        <Lock className="h-3.5 w-3.5 text-amber-500" />
                      )}
                      <span>
                        {completedCount > 0 && !isCompleted
                          ? 'Continue Course'
                          : course.contentStatus === 'COMPLETE'
                          ? 'Open Course'
                          : 'View Preview'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
