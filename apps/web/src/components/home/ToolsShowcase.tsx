import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Database,
  FolderTree,
  Globe,
  Terminal,
} from 'lucide-react';

const TOOLS = [
  {
    title: 'Online Compiler',
    href: '/compiler/python',
    icon: Terminal,
    accent: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    description:
      'Write, run, and experiment with code in Python, C, C++, Java, JavaScript, PHP, TypeScript, C#, Go, and Rust with stdin, stdout, and compiler diagnostics.',
    cta: 'Open Compiler',
  },
  {
    title: 'SQL Online IDE',
    href: '/sql',
    icon: Database,
    accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    description:
      'Practice SQL queries using an isolated SQLite 3 database with a live Database Explorer, 5 sample tables, autocomplete, and multi-statement results.',
    cta: 'Open SQL IDE',
  },
  {
    title: 'Web Playground',
    href: '/playground/web',
    icon: Globe,
    accent: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
    description:
      'Experiment with HTML, CSS, and JavaScript inside a sandboxed browser preview with Desktop, Tablet, and Mobile viewports and a live console.',
    cta: 'Open Web Playground',
  },
  {
    title: 'Multi-file Playground',
    href: '/playground/web',
    icon: FolderTree,
    accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    description:
      'Organize nested files and folders, edit across multiple Monaco tabs, import/export ZIP archives, and share projects via unique read-only URLs.',
    cta: 'Build Multi-file Project',
  },
  {
    title: 'Code Visualizer',
    href: '/visualizer',
    icon: Activity,
    accent: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
    description:
      'Understand program execution with step-by-step Python and JavaScript tracing, live variable inspection, call-stack frames, and timeline controls.',
    cta: 'Open Visualizer',
  },
];

export function ToolsShowcase() {
  return (
    <section id="tools" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Interactive Programming Tools
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Launch any workspace directly in your browser—no local installation required.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.title}
              href={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-500/50 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <div>
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border ${tool.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                  {tool.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.description}
                </p>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 group-hover:gap-2 transition-all">
                <span>{tool.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
