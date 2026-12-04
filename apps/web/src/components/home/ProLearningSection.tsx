import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Crown,
  GraduationCap,
  Terminal,
} from 'lucide-react';
import { getLearningPaths } from '@/lib/pro/content';

export function ProLearningSection() {
  const featuredPaths = getLearningPaths().slice(0, 3);

  return (
    <section
      id="pro-learning"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
            <Crown className="h-3.5 w-3.5 text-amber-500" />
            <span>CodeOrbit PRO</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Structured Learning Paths &amp; Premium Courses
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Follow guided multi-course learning paths, study in-depth modules
            with interactive code examples, and track lesson completion locally.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/pro"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <span>Open PRO Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-1.5">
          <Compass className="h-5 w-5 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Structured Learning Paths
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            6 career-oriented paths sequencing courses from fundamentals to
            application development.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-1.5">
          <GraduationCap className="h-5 w-5 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            In-Depth Courses
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            48 complete lessons across Python, JavaScript, and SQL plus
            curriculum previews.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-1.5">
          <Terminal className="h-5 w-5 text-indigo-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Interactive Examples
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Run Python, JavaScript, and SQL directly inside lessons via
            CodeOrbit’s execution tools.
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-1.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Learning Progress
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Track completed lessons, resume courses, and monitor overall path
            completion.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {featuredPaths.map((path) => (
          <Link
            key={path.id}
            href={`/pro/paths/${path.slug}`}
            className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 transition hover:border-indigo-500/50"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{path.courseCount} courses</span>
                <span>{path.estimatedHours} hrs</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                {path.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {path.description}
              </p>
            </div>
            <div className="mt-4 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              Explore Path →
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
