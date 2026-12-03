import { CheckCircle2 } from 'lucide-react';

const BENEFITS = [
  {
    title: 'Zero Local Compiler Setup',
    description:
      'Run Python, C, C++, Java, JavaScript, PHP, TypeScript, C#, Go, and Rust directly from your browser.',
  },
  {
    title: 'Isolated SQL Sandbox',
    description:
      'Query a 5-table SQLite 3 database with per-session isolation, schema inspection, and instant reset.',
  },
  {
    title: 'Sandboxed Web Preview',
    description:
      'Build HTML, CSS, and JavaScript pages with responsive Desktop, Tablet, and Mobile viewports.',
  },
  {
    title: 'Multi-File Project Organization',
    description:
      'Create nested folders, edit across multiple Monaco tabs, and import or export ZIP archives.',
  },
  {
    title: 'Shareable Read-Only Links',
    description:
      'Save multi-file projects and share unique URLs so others can inspect or fork your work.',
  },
  {
    title: 'Step-by-Step Execution Tracing',
    description:
      'Inspect variables, call-stack frames, and line-by-line flow in Python and JavaScript.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Choose a Tool or Language',
    description:
      'Pick from 10 compiler languages, the SQLite IDE, the Multi-file Web Playground, or the Code Visualizer.',
  },
  {
    step: '02',
    title: 'Write and Execute Code',
    description:
      'Edit in Monaco with syntax highlighting, provide standard input, and run against real execution engines.',
  },
  {
    step: '03',
    title: 'Explore Results and Understand',
    description:
      'Inspect stdout, compiler diagnostics, query tables, live browser previews, or step-by-step variable traces.',
  },
];

export function BenefitsAndSteps() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Built for Practical Coding
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Every workspace focuses on real execution, clean diagnostics, and fast iteration.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-5"
            >
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {b.title}
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {b.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="mb-10 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How It Works
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
              >
                <span className="inline-block rounded-md bg-indigo-600/15 px-2.5 py-1 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  STEP {s.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
