import Link from 'next/link';
import { SUPPORTED_LANGUAGES } from '@codeorbit/shared';

const VISUALIZER_SUPPORTED = new Set(['python', 'javascript']);

export function LanguagesSection() {
  return (
    <section
      id="languages"
      className="border-y border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Supported Compiler Languages
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              Ten languages execute in isolated remote sandboxes. Python and
              JavaScript also support step-by-step tracing in the Code Visualizer.
            </p>
          </div>
          <Link
            href="/visualizer"
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Explore Code Visualizer →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const hasVisualizer = VISUALIZER_SUPPORTED.has(lang.id);
            return (
              <Link
                key={lang.id}
                href={`/compiler/${lang.id}`}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 transition hover:border-indigo-500/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {lang.displayName}
                  </span>
                  <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {lang.fileExtension}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {lang.runtimeVersion}
                  </span>
                  {hasVisualizer && (
                    <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-300">
                      + Visualizer
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
