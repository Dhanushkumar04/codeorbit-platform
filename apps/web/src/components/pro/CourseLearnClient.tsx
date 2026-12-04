'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  Lightbulb,
  Lock,
  Menu,
  X,
} from 'lucide-react';
import {
  CourseCatalogItem,
  CourseLesson,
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
import { AccessBadge, ProBrandBadge } from './AccessBadge';
import { ProInteractiveExample } from './ProInteractiveExample';

interface CourseLearnClientProps {
  course: CourseCatalogItem;
  modules: CourseModule[];
  lessons: CourseLessonSummary[];
  currentModule: CourseModule | null;
  lessonSummary: CourseLessonSummary;
  lesson: CourseLesson | null;
  prevLesson: CourseLessonSummary | null;
  nextLesson: CourseLessonSummary | null;
  entitlement: EntitlementDecision;
}

export function CourseLearnClient({
  course,
  modules,
  lessons,
  currentModule,
  lessonSummary,
  lesson,
  prevLesson,
  nextLesson,
  entitlement,
}: CourseLearnClientProps) {
  const {
    courses: progressByCourse,
    hydrateFromServer,
    recordLessonVisit,
    toggleLessonCompleted,
  } = useProProgressStore();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showExerciseHint, setShowExerciseHint] = useState(false);

  useEffect(() => {
    void hydrateFromServer();
  }, [hydrateFromServer]);

  useEffect(() => {
    if (entitlement.allowed && lesson) {
      recordLessonVisit({
        courseId: course.id,
        lessonId: lesson.id,
        lessonSlug: lesson.slug,
      });
    }
  }, [course.id, entitlement.allowed, lesson, recordLessonVisit]);

  const record = progressByCourse[course.id];
  const completedIds = record?.completedLessonIds ?? [];
  const pct = getCoursePercentage(completedIds.length, lessons.length);
  const isCompleted = completedIds.includes(lessonSummary.id);

  const previewLessons = lessons.filter(
    (l) => l.effectiveAccess === 'FREE' || l.effectiveAccess === 'PRO_PREVIEW'
  );

  const sidebarContent = (
    <div className="space-y-5">
      <div>
        <Link
          href={`/pro/courses/${course.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Course Overview</span>
        </Link>
        <h2 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
          {course.title}
        </h2>
        <div className="mt-2 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Progress</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {pct}% ({completedIds.length}/{lessons.length})
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <nav aria-label="Course modules and lessons" className="space-y-4">
        {modules.map((mod) => {
          const modLessons = lessons.filter((l) => l.moduleId === mod.id);
          return (
            <div key={mod.id} className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {mod.title}
              </div>
              <ul className="space-y-1">
                {modLessons.map((item) => {
                  const active = item.slug === lessonSummary.slug;
                  const done = completedIds.includes(item.id);
                  const locked = item.effectiveAccess === 'PRO_LOCKED';
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/pro/courses/${course.slug}/learn?lesson=${item.slug}`}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                          active
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <span className="truncate">
                          {item.order}. {item.title}
                        </span>
                        {done ? (
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              active ? 'text-white' : 'text-emerald-500'
                            }`}
                          />
                        ) : locked ? (
                          <Lock
                            className={`h-3.5 w-3.5 shrink-0 ${
                              active ? 'text-amber-200' : 'text-amber-500'
                            }`}
                          />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      {/* Mobile Curriculum Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open course curriculum"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200"
        >
          <Menu className="h-4 w-4" />
          <span>Curriculum</span>
        </button>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {pct}% complete
        </span>
      </div>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Course curriculum navigation"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] overflow-y-auto bg-white dark:bg-slate-950 p-5 shadow-xl border-r border-slate-200 dark:border-slate-800">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Course Curriculum
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close course curriculum"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-5 overflow-y-auto">
          {sidebarContent}
        </aside>

        {/* Center Main Lesson Content */}
        <main className="flex-1 px-4 py-8 sm:px-8 max-w-4xl mx-auto w-full">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/pro" className="hover:text-indigo-500">
              PRO
            </Link>
            <span>/</span>
            <Link href="/pro/courses" className="hover:text-indigo-500">
              Courses
            </Link>
            <span>/</span>
            <Link
              href={`/pro/courses/${course.slug}`}
              className="hover:text-indigo-500"
            >
              {course.title}
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {lessonSummary.title}
            </span>
          </nav>

          {!entitlement.allowed || !lesson ? (
            /* Locked Content Experience */
            <section className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <ProBrandBadge label="CodeOrbit PRO" />
                <AccessBadge accessLevel={entitlement.accessLevel} />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 font-semibold text-sm">
                  <Lock className="h-4 w-4" />
                  <span>Protected Premium Lesson</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {lessonSummary.order}. {lessonSummary.title}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {entitlement.reason}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 space-y-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  About {course.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {course.description}
                </p>
                <div className="grid gap-3 sm:grid-cols-2 pt-2">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Learning Outcomes
                    </div>
                    <ul className="mt-1.5 list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {course.learningOutcomes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Included Modules ({modules.length})
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {modules.map((m) => (
                        <li key={m.id}>{m.title}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {previewLessons.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Open Preview Lessons in This Course
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {previewLessons.map((pl) => (
                      <Link
                        key={pl.id}
                        href={`/pro/courses/${course.slug}/learn?lesson=${pl.slug}`}
                        className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-indigo-500"
                      >
                        <span className="truncate">
                          {pl.order}. {pl.title}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/pro/courses/${course.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>View Course Details</span>
                </Link>
                <Link
                  href="/pro"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                >
                  <span>Explore PRO Learning</span>
                </Link>
              </div>
            </section>
          ) : (
            /* Authorized Full Lesson View */
            <article className="space-y-8">
              <header className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {currentModule && (
                    <span className="rounded bg-indigo-500/15 px-2.5 py-0.5 font-semibold text-indigo-700 dark:text-indigo-300">
                      {currentModule.title}
                    </span>
                  )}
                  <AccessBadge accessLevel={entitlement.accessLevel} compact />
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{lesson.estimatedMinutes} min</span>
                  </span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {lesson.title}
                </h1>

                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {lesson.introduction}
                </p>

                {lesson.learningObjectives.length > 0 && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4">
                    <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                      <span>Learning Objectives</span>
                    </h2>
                    <ul className="mt-2 list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {lesson.learningObjectives.map((obj) => (
                        <li key={obj}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </header>

              {/* Lesson Sections */}
              <div className="space-y-10">
                {lesson.sections.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="space-y-4 scroll-mt-24"
                  >
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {section.heading}
                    </h2>

                    {section.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        {p}
                      </p>
                    ))}

                    {section.syntax && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3.5">
                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Syntax
                        </div>
                        <pre className="overflow-x-auto font-mono text-xs sm:text-sm text-indigo-700 dark:text-indigo-300">
                          {section.syntax}
                        </pre>
                      </div>
                    )}

                    {section.note && (
                      <div className="flex gap-3 rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-4 text-sm text-slate-700 dark:text-slate-300">
                        <Info className="h-4 w-4 shrink-0 text-indigo-500 mt-0.5" />
                        <div>
                          <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                            Note:{' '}
                          </span>
                          {section.note}
                        </div>
                      </div>
                    )}

                    {section.commonMistake && (
                      <div className="flex gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-slate-700 dark:text-slate-300">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                        <div>
                          <span className="font-semibold text-amber-700 dark:text-amber-300">
                            Common Mistake:{' '}
                          </span>
                          {section.commonMistake}
                        </div>
                      </div>
                    )}

                    {section.example && (
                      <ProInteractiveExample
                        title={section.example.title}
                        language={section.example.language}
                        initialCode={section.example.code}
                        expectedOutput={section.example.expectedOutput}
                        executable={section.example.executable}
                        stdin={section.example.stdin}
                      />
                    )}
                  </section>
                ))}
              </div>

              {/* Practice Exercise */}
              {lesson.exercise && (
                <section
                  id="practice-exercise"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Practice Exercise
                    </h2>
                    <button
                      type="button"
                      onClick={() => setShowExerciseHint((s) => !s)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                      <span>{showExerciseHint ? 'Hide Hint' : 'Show Hint'}</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {lesson.exercise.prompt}
                  </p>
                  {showExerciseHint && (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                      {lesson.exercise.hint}
                    </div>
                  )}
                  <ProInteractiveExample
                    title="Exercise Sandbox"
                    language={lesson.exercise.language}
                    initialCode={lesson.exercise.starterCode}
                    expectedOutput={lesson.exercise.expectedOutput}
                    executable={lesson.exercise.executable}
                  />
                </section>
              )}

              {/* Summary */}
              {lesson.summary.length > 0 && (
                <section
                  id="lesson-summary"
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5 space-y-2"
                >
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Lesson Summary
                  </h2>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {lesson.summary.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Completion & Prev/Next Footer */}
              <footer className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      toggleLessonCompleted({
                        courseId: course.id,
                        lessonId: lesson.id,
                        lessonSlug: lesson.slug,
                      })
                    }
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                      isCompleted
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-emerald-500'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {isCompleted ? 'Completed' : 'Mark as Completed'}
                    </span>
                  </button>

                  {lesson.relatedTutorialHref && (
                    <Link
                      href={lesson.relatedTutorialHref}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Open Free Tutorial Track →
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {prevLesson ? (
                    <Link
                      href={`/pro/courses/${course.slug}/learn?lesson=${prevLesson.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-500"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Prev: {prevLesson.title}</span>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextLesson && (
                    <Link
                      href={`/pro/courses/${course.slug}/learn?lesson=${nextLesson.slug}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <span>Next: {nextLesson.title}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </footer>
            </article>
          )}
        </main>

        {/* Desktop Right TOC & Resources */}
        {entitlement.allowed && lesson && (
          <aside className="hidden xl:block w-64 shrink-0 border-l border-slate-200 dark:border-slate-800 p-5">
            <div className="sticky top-20 space-y-6">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  On This Lesson
                </h2>
                <ul className="mt-3 space-y-2 text-xs">
                  {lesson.sections.map((sec) => (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        className="text-slate-600 dark:text-slate-300 hover:text-indigo-500"
                      >
                        {sec.heading}
                      </a>
                    </li>
                  ))}
                  {lesson.exercise && (
                    <li>
                      <a
                        href="#practice-exercise"
                        className="text-slate-600 dark:text-slate-300 hover:text-indigo-500"
                      >
                        Practice Exercise
                      </a>
                    </li>
                  )}
                  <li>
                    <a
                      href="#lesson-summary"
                      className="text-slate-600 dark:text-slate-300 hover:text-indigo-500"
                    >
                      Lesson Summary
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        )}
      </div>

      <PublicFooter />
    </div>
  );
}
