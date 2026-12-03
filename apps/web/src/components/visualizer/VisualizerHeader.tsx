'use client';

import Link from 'next/link';
import {
  Activity,
  Code2,
  Database,
  Globe,
  Moon,
  Sparkles,
  Sun,
  Terminal,
} from 'lucide-react';
import {
  VISUALIZER_EXAMPLES,
  VisualizerLanguage,
} from '@codeorbit/shared';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

export function VisualizerHeader() {
  const { language, theme, setLanguage, loadExample, toggleTheme } =
    useVisualizerStore();

  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';
  const examples = VISUALIZER_EXAMPLES[language];

  const handleExampleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    const found = examples.find((ex) => ex.id === id);
    if (found) loadExample(found.code);
    e.target.value = '';
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2 text-slate-100">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            {appName}
          </span>
          <span className="hidden rounded border border-violet-700/50 bg-violet-950/80 px-2 py-0.5 text-xs font-medium text-violet-300 sm:inline-block">
            Code Visualizer
          </span>
        </Link>

        <nav
          aria-label="Workspace Switcher"
          className="hidden lg:flex items-center gap-1 rounded-lg bg-slate-800/80 p-1"
        >
          <Link
            href="/compiler/python"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Compiler</span>
          </Link>
          <Link
            href="/sql"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Database className="h-3.5 w-3.5" />
            <span>SQL</span>
          </Link>
          <Link
            href="/playground/web"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Web</span>
          </Link>
          <Link
            href="/visualizer"
            aria-current="page"
            className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Visualizer</span>
          </Link>
        </nav>

        <select
          aria-label="Visualizer Language"
          value={language}
          onChange={(e) => setLanguage(e.target.value as VisualizerLanguage)}
          className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 outline-none focus:border-indigo-500"
        >
          <option value="python">Python (sys.settrace)</option>
          <option value="javascript">JavaScript (Node AST Trace)</option>
        </select>

        <div className="flex items-center gap-1">
          <Sparkles className="hidden h-3.5 w-3.5 text-indigo-400 sm:block" />
          <select
            aria-label="Load visualizer example"
            defaultValue=""
            onChange={handleExampleChange}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 outline-none focus:border-indigo-500"
          >
            <option value="" disabled>
              Examples...
            </option>
            {examples.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle visualizer theme"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
      >
        {theme === 'vs-dark' ? (
          <Sun className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-indigo-400" />
        )}
      </button>
    </header>
  );
}
