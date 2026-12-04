import Link from 'next/link';
import { ArrowRight, Award, Layers, Swords } from 'lucide-react';

export function PracticeSection() {
  return (
    <section
      id="practice-and-assessments"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Coding Challenges, Topics &amp; Assessments
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Practice 100 original algorithms and data-structure problems with
            automated Judge0 test evaluation, or take timed assessments.
          </p>
        </div>
        <Link
          href="/practice"
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <span>Start Practicing</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <Link
          href="/practice"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2 transition hover:border-indigo-500/50"
        >
          <Swords className="h-5 w-5 text-indigo-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            100 Coding Challenges
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            40 Easy, 40 Medium, and 20 Hard problems with visible &amp; hidden
            test cases and submission history.
          </p>
        </Link>

        <Link
          href="/practice/topics"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2 transition hover:border-indigo-500/50"
        >
          <Layers className="h-5 w-5 text-indigo-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Topic-Wise Practice
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Master Arrays, Strings, Graphs, Dynamic Programming, Trees, and more
            by focused topic tracks.
          </p>
        </Link>

        <Link
          href="/assessments"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2 transition hover:border-indigo-500/50"
        >
          <Award className="h-5 w-5 text-emerald-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Timed Skill Assessments
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Multiple-choice and mixed coding assessments with server-enforced
            deadlines and detailed reviews.
          </p>
        </Link>
      </div>
    </section>
  );
}
