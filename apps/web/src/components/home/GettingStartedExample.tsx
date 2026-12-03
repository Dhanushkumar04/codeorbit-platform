import Link from 'next/link';
import { ArrowRight, Play } from 'lucide-react';

export function GettingStartedExample() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="grid gap-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Try Your First Program
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            Open the Python Online Compiler to run interactive programs with
            standard input, inspect execution time, or switch to any of the ten
            supported languages.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/compiler/python"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Open in Python Compiler</span>
            </Link>
            <Link
              href="/visualizer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Trace in Visualizer</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200">
          <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2 text-slate-400">
            <span>main.py (Example)</span>
            <span>Python 3.12.5</span>
          </div>
          <pre className="overflow-x-auto leading-6">
            <code>{`name = input("Enter your name: ")
print("Hello,", name)`}</code>
          </pre>
          <div className="mt-3 grid gap-2 border-t border-slate-800 pt-3 sm:grid-cols-2">
            <div>
              <div className="text-[10px] uppercase text-slate-400">Input (stdin)</div>
              <div className="mt-0.5 text-slate-300">Batman</div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">Expected Output</div>
              <div className="mt-0.5 text-emerald-400">Hello, Batman</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
