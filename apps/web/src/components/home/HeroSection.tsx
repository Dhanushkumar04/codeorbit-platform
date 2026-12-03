import Link from 'next/link';
import { ArrowRight, Code2, Play } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="border-b border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            <Code2 className="h-3.5 w-3.5" />
            <span>Browser-Based Coding &amp; Visualization Workspace</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            Learn to Code. Write. Run. Understand.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Explore programming languages, experiment with code, build multi-file
            web projects, query SQL databases, and understand how programs execute
            step by step — all in one place.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/compiler/python"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start Coding</span>
            </Link>
            <a
              href="#tools"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 transition hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <span>Explore Tools</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Original visual composition representing CodeOrbit's live tools */}
        <div
          aria-label="Preview of CodeOrbit development workspace"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-4 text-slate-100 shadow-2xl"
        >
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="ml-2 font-mono text-slate-400">main.py · CodeOrbit</span>
            </div>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] text-emerald-400">
              Python 3.12.5
            </span>
          </div>

          <pre className="overflow-x-auto rounded-lg bg-slate-900/90 p-4 font-mono text-xs leading-6 text-slate-200 sm:text-sm">
            <code>{`def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print("4! =", factorial(4))`}</code>
          </pre>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Output
              </div>
              <div className="mt-1 text-emerald-400">4! = 24</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Visualizer Stack
              </div>
              <div className="mt-1 text-indigo-300">factorial(n=4) → 3 → 2 → 1</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
