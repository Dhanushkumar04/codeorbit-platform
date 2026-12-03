'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Terminal,
} from 'lucide-react';
import { TutorialLesson, TutorialTrack } from '@codeorbit/shared';
import { useLearningProgressStore } from '@/features/learn/store/useLearningProgressStore';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

interface LanguageTrackViewProps {
  track: TutorialTrack;
  lessons: TutorialLesson[];
}

export function LanguageTrackView({ track, lessons }: LanguageTrackViewProps) {
  const { completedLessonIds } = useLearningProgressStore();
  const firstLesson = lessons[0];
  const completedCount = lessons.filter((l) =>
    completedLessonIds.includes(l.id)
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-10 sm:px-6 space-y-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8">
          <div className="max-w-2xl space-y-3">
            <Link
              href="/learn"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              ← Back to All Tutorials
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Learn {track.name}
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              {track.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span>{lessons.length} lessons</span>
              <span>·</span>
              <span>{completedCount} completed</span>
              {!track.isCompleteBeginnerTrack && (
                <>
                  <span>·</span>
                  <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-600 dark:text-amber-300">
                    Core Foundations Track
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {firstLesson && (
              <Link
                href={`/learn/${track.id}/${firstLesson.slug}`}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <span>Start Learning</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href={`/compiler/${track.compilerLanguageId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Terminal className="h-4 w-4" />
              <span>{track.name} Compiler</span>
            </Link>
            {track.visualizerSupported && (
              <Link
                href="/visualizer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Activity className="h-4 w-4" />
                <span>Visualizer</span>
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-8">
          {track.chapters.map((chapter) => {
            const chLessons = lessons.filter((l) => l.chapterId === chapter.id);
            return (
              <section
                key={chapter.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden"
              >
                <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-5 py-3.5">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {chapter.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {chapter.description}
                  </p>
                </div>

                <ul className="divide-y divide-slate-200 dark:divide-slate-800/70">
                  {chLessons.map((lesson) => {
                    const done = completedLessonIds.includes(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/learn/${track.id}/${lesson.slug}`}
                          className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                          <div>
                            <div className="font-semibold text-slate-900 dark:text-white">
                              {lesson.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {lesson.description}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-xs text-slate-400">
                            <span className="hidden sm:inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              {lesson.readingMinutes}m
                            </span>
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <ArrowRight className="h-4 w-4" />
                            )}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
