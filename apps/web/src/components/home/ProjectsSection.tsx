import Link from 'next/link';
import { ArrowRight, Award, FolderGit2, Trophy } from 'lucide-react';
import { queryGuidedProjects } from '@/lib/projects/projectService';

export function ProjectsSection() {
  const featured = queryGuidedProjects().slice(0, 3);

  return (
    <section
      id="guided-projects"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 border-b border-slate-200 dark:border-slate-800/80"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Guided Projects, Achievements &amp; Certificates
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Apply your skills in multi-file Playground projects, earn XP and
            achievements, and generate verifiable PDF certificates.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <span>Explore Projects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        {featured.map((proj) => (
          <Link
            key={proj.id}
            href={`/projects/${proj.slug}`}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-2 transition hover:border-indigo-500/50"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{proj.difficulty}</span>
              <span>{proj.estimatedHours} hrs</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {proj.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {proj.description}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/projects/dashboard"
          className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm font-semibold hover:border-indigo-500"
        >
          <FolderGit2 className="h-5 w-5 text-indigo-500" />
          <span>Project Dashboard</span>
        </Link>
        <Link
          href="/gamification"
          className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm font-semibold hover:border-indigo-500"
        >
          <Trophy className="h-5 w-5 text-amber-500" />
          <span>XP, Streaks &amp; Badges</span>
        </Link>
        <Link
          href="/certificates"
          className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm font-semibold hover:border-indigo-500"
        >
          <Award className="h-5 w-5 text-emerald-500" />
          <span>Verifiable Certificates</span>
        </Link>
      </div>
    </section>
  );
}
