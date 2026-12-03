'use client';

import Link from 'next/link';
import { Activity, Code2, Database, Globe, Moon, Sun, Terminal } from 'lucide-react';
import { useSqlStore } from '@/features/sql/store/useSqlStore';

export function SqlHeader() {
  const { theme, dialect, toggleTheme } = useSqlStore();
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-100">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-base font-bold tracking-tight text-white">
              {appName}
            </span>
            <span className="ml-2 hidden rounded bg-emerald-950/80 border border-emerald-700/50 px-2 py-0.5 text-xs font-medium text-emerald-300 sm:inline-block">
              SQL IDE ({dialect})
            </span>
          </div>
        </Link>

        <nav aria-label="Workspace Switcher" className="flex items-center gap-1 rounded-lg bg-slate-800/80 p-1">
          <Link
            href="/compiler/python"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Compiler</span>
          </Link>
          <Link
            href="/sql"
            aria-current="page"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs"
          >
            <Database className="h-3.5 w-3.5" />
            <span>SQL IDE</span>
          </Link>
          <Link
            href="/playground/web"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Web</span>
          </Link>
          <Link
            href="/visualizer"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Visualizer</span>
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle SQL editor theme"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          {theme === 'vs-dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-400" />
          )}
          <span className="hidden sm:inline">
            {theme === 'vs-dark' ? 'Light' : 'Dark'}
          </span>
        </button>
      </div>
    </header>
  );
}
