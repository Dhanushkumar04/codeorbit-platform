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
} from 'lucide-react';
import { TutorialLesson, TutorialTrack } from '@codeorbit/shared';
import { useLearningProgressStore } from '@/features/learn/store/useLearningProgressStore';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';
import { LessonSidebar } from './LessonSidebar';
import { LessonTocSidebar } from './LessonTocSidebar';
import { InteractiveLessonExample } from './InteractiveLessonExample';

interface LessonReaderProps {
  track: TutorialTrack;
  lessons: TutorialLesson[];
  lesson: TutorialLesson;
  prevLesson: TutorialLesson | null;
  nextLesson: TutorialLesson | null;
  relatedLessons: TutorialLesson[];
}

export function LessonReader({
  track,
  lessons,
  lesson,
  prevLesson,
  nextLesson,
  relatedLessons,
}: LessonReaderProps) {
  const {
    completedLessonIds,
    recordLessonView,
    toggleLessonCompleted,
  } = useLearningProgressStore();

  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    recordLessonView(lesson);
  }, [lesson, recordLessonView]);

  const isCompleted = completedLessonIds.includes(lesson.id);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <div className="flex flex-1 flex-col lg:flex-row">
        <LessonSidebar
          track={track}
          lessons={lessons}
          activeSlug={lesson.slug}
        />

        <main className="flex-1 px-4 py-8 sm:px-8 max-w-4xl mx-auto w-full">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
          >
            <Link href="/learn" className="hover:text-indigo-500">
              Learn
            </Link>
            <span>/</span>
            <Link href={`/learn/${track.id}`} className="hover:text-indigo-500">
              {track.name}
            </Link>
            <span>/</span>
            <span className="text-slate-800 dark:text-slate-200 font-medium">
              {lesson.title}
            </span>
          </nav>

          {/* Title & Metadata */}
          <header className="border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-semibold text-indigo-600 dark:text-indigo-300">
                {lesson.chapterTitle}
              </span>
              <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-600 dark:text-slate-300">
                {lesson.difficulty}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" />
                <span>{lesson.readingMinutes} min read</span>
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {lesson.title}
            </h1>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
              {lesson.description}
            </p>

            {lesson.learningObjectives.length > 0 && (
              <div className="mt-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4">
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
          <article className="mt-8 space-y-10">
            {lesson.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    {p}
                  </p>
                ))}

                {sec.syntax && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200">
                    <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">
                      Syntax
                    </div>
                    <pre className="overflow-x-auto">{sec.syntax}</pre>
                  </div>
                )}

                {sec.example && (
                  <InteractiveLessonExample
                    title={sec.example.title}
                    language={lesson.language}
                    initialCode={sec.example.code}
                    expectedOutput={sec.example.expectedOutput}
                    executable={sec.example.executable}
                    stdin={sec.example.stdin}
                    visualizerSupported={
                      track.visualizerSupported && sec.example.executable
                    }
                  />
                )}

                {sec.note && (
                  <div className="flex items-start gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3 text-sm text-indigo-900 dark:text-indigo-200">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                    <span>{sec.note}</span>
                  </div>
                )}

                {sec.commonMistake && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                    <span>
                      <strong>Common Mistake:</strong> {sec.commonMistake}
                    </span>
                  </div>
                )}
              </section>
            ))}

            {/* Practice Exercise */}
            <section
              id="practice-exercise"
              className="scroll-mt-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Practice Exercise
                </h2>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                </button>
              </div>

              <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                {lesson.exercise.prompt}
              </p>

              {showHint && (
                <p className="mt-2 rounded-md bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
                  Hint: {lesson.exercise.hint}
                </p>
              )}

              <InteractiveLessonExample
                title="Try It Yourself"
                language={lesson.language}
                initialCode={lesson.exercise.starterCode}
                expectedOutput={lesson.exercise.expectedOutput}
                executable={lesson.exercise.executable}
                visualizerSupported={
                  track.visualizerSupported && lesson.exercise.executable
                }
              />
            </section>
          </article>

          {/* Completion Action & Prev/Next */}
          <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleLessonCompleted(lesson.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  isCompleted
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
              </button>

              <Link
                href={`/learn/${track.id}`}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Back to {track.name} Curriculum
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {prevLesson ? (
                <Link
                  href={`/learn/${track.id}/${prevLesson.slug}`}
                  className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:border-indigo-500/50"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous Lesson</span>
                  </span>
                  <span className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {prevLesson.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextLesson && (
                <Link
                  href={`/learn/${track.id}/${nextLesson.slug}`}
                  className="flex flex-col items-end rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-right hover:border-indigo-500/50"
                >
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {nextLesson.title}
                  </span>
                </Link>
              )}
            </div>
          </div>
        </main>

        <LessonTocSidebar
          track={track}
          lesson={lesson}
          relatedLessons={relatedLessons}
        />
      </div>

      <PublicFooter />
    </div>
  );
}
