import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import {
  getLessonsForLanguage,
  getTutorialTracks,
} from '@/lib/tutorials/content';

export function LearningSection() {
  const tracks = getTutorialTracks();

  return (
    <section
      id="learning"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Structured Programming Tutorials
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Follow step-by-step lessons with runnable code examples and local
            progress tracking.
          </p>
        </div>
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          <span>Browse All Tutorials</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tracks.map((track) => {
          const count = getLessonsForLanguage(track.id).length;
          return (
            <Link
              key={track.id}
              href={`/learn/${track.id}`}
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 transition hover:border-indigo-500/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {track.name}
                  </span>
                  <BookOpen className="h-4 w-4 text-indigo-500" />
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {track.tagline}
                </p>
              </div>
              <div className="mt-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {count} lessons →
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
