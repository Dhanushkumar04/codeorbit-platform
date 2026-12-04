'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Lock,
  PlayCircle,
  Target,
} from 'lucide-react';
import {
  CourseCatalogItem,
  CourseLessonSummary,
  CourseModule,
  EntitlementDecision,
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

interface CourseDetailClientProps {
  course: CourseCatalogItem;
  modules: CourseModule[];
  lessons: CourseLessonSummary[];
  entitlement: EntitlementDecision;
}

export function CourseDetailClient({
  course,
  modules,
  lessons,
  entitlement,
}: CourseDetailClientProps) {
  const { courses: progressByCourse, hydrateFromServer } = useProProgressStore();

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  const record = progressByCourse[course.id];
  const completedIds = record?.completedLessonIds ?? [];
  const pct = getCoursePercentage(completedIds.length, lessons.length);
  const firstLesson = lessons[0] ?? null;
  const resumeSlug = record?.lastAccessedLessonSlug ?? firstLesson?.slug ?? null;

  const previewLessons = lessons.filter(
    (l) => l.effectiveAccess === 'FREE' || l.effectiveAccess === 'PRO_PREVIEW'
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <div>
          <Link
            href="/pro/courses"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-500"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Premium Courses</span>
          </Link>
        </div>

        {/* Hero / Overview */}
        <section className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <ProBrandBadge label={course.language} />
              <AccessBadge accessLevel={entitlement.accessLevel} />
              <ContentStatusBadge status={course.contentStatus} />
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                {course.difficulty}
              </span>
            </div>

            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {course.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-500" />
                <span>{course.estimatedHours} hours estimated</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-indigo-500" />
                <span>{modules.length} modules</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-indigo-500" />
                <span>{lessons.length} lessons</span>
              </span>
            </div>

            {/* Outcomes & Prerequisites */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-2.5">
                <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  <Target className="h-4 w-4 text-indigo-500" />
                  <span>Learning Outcomes</span>
                </h2>
                <ul className="list-disc pl-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  {course.learningOutcomes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Prerequisites
                  </h2>
                  <ul className="mt-2 list-disc pl-4 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {course.prerequisites.map((pre) => (
                      <li key={pre}>{pre}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Skills Covered
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {course.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action / Access Sidebar */}
          <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-6 h-fit space-y-5">
            {lessons.length > 0 ? (
              <>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Course Progress
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {completedIds.length} of {lessons.length} lessons completed
                  </p>
                </div>

                {resumeSlug && (
                  <Link
                    href={`/pro/courses/${course.slug}/learn?lesson=${resumeSlug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                  >
                    <PlayCircle className="h-4 w-4" />
                    <span>
                      {completedIds.length > 0 || record?.lastAccessedLessonSlug
                        ? 'Continue Learning'
                        : 'Start Learning'}
                    </span>
                  </Link>
                )}

                {previewLessons.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Open / Preview Lessons ({previewLessons.length})
                    </div>
                    <ul className="space-y-1.5">
                      {previewLessons.slice(0, 3).map((l) => (
                        <li key={l.id}>
                          <Link
                            href={`/pro/courses/${course.slug}/learn?lesson=${l.slug}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-500"
                          >
                            <span className="truncate">{l.title}</span>
                            <Eye className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Lock className="h-4 w-4 text-amber-500" />
                  <span>Curriculum Outline Preview</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  This course is part of the CodeOrbit PRO catalog roadmap and
                  is currently represented as a structured preview. Full
                  interactive lessons are scheduled for upcoming content
                  releases.
                </p>
                <Link
                  href="/pro/courses"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-500"
                >
                  <span>Explore Complete Courses</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-500 dark:text-slate-400">
              <p>{entitlement.reason}</p>
              {course.relatedTutorialHref && (
                <Link
                  href={course.relatedTutorialHref}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  <span>Related Free Tutorial</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </aside>
        </section>

        {/* Course Modules & Syllabus */}
        {modules.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Course Curriculum
            </h2>
            <div className="space-y-4">
              {modules.map((mod) => {
                const modLessons = lessons.filter((l) => l.moduleId === mod.id);
                return (
                  <div
                    key={mod.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 overflow-hidden"
                  >
                    <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 px-5 py-4">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {mod.description}
                      </p>
                    </div>
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
                      {modLessons.map((lesson) => {
                        const isDone = completedIds.includes(lesson.id);
                        const isLocked = lesson.effectiveAccess === 'PRO_LOCKED';
                        return (
                          <li key={lesson.id}>
                            <Link
                              href={`/pro/courses/${course.slug}/learn?lesson=${lesson.slug}`}
                              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                                ) : isLocked ? (
                                  <Lock className="h-4 w-4 shrink-0 text-amber-500" />
                                ) : (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-indigo-500" />
                                )}
                                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                                  {lesson.order}. {lesson.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                                <span>{lesson.estimatedMinutes} min</span>
                                <AccessBadge
                                  accessLevel={lesson.effectiveAccess}
                                  compact
                                />
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
