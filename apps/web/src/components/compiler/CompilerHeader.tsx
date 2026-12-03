'use client';

import Link from 'next/link';
import { Activity, Code2, Database, Globe, Moon, Settings, Sun, Columns2, Rows2, Terminal } from 'lucide-react';
import { LanguageId } from '@codeorbit/shared';
import { LanguageSelector } from './LanguageSelector';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

interface CompilerHeaderProps {
  activeLanguage: LanguageId;
}

export function CompilerHeader({ activeLanguage }: CompilerHeaderProps) {
  const {
    settings,
    splitDirection,
    toggleTheme,
    setSplitDirection,
    setSettingsOpen,
    setLanguage,
  } = useCompilerStore();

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
            <span className="ml-2 hidden rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-indigo-300 sm:inline-block">
              Online Compiler
            </span>
          </div>
        </Link>

        <div className="h-5 w-px bg-slate-700 hidden sm:block" />

        <LanguageSelector activeLanguage={activeLanguage} onSelect={setLanguage} />

        <nav aria-label="Workspace Switcher" className="hidden lg:flex items-center gap-1 rounded-lg bg-slate-800/80 p-1">
          <Link
            href={`/compiler/${activeLanguage}`}
            aria-current="page"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs"
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Compiler</span>
          </Link>
          <Link
            href="/sql"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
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
          onClick={() =>
            setSplitDirection(splitDirection === 'horizontal' ? 'vertical' : 'horizontal')
          }
          title={
            splitDirection === 'horizontal'
              ? 'Switch to vertical split'
              : 'Switch to horizontal split'
          }
          aria-label="Toggle split layout"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 md:inline-flex"
        >
          {splitDirection === 'horizontal' ? (
            <Rows2 className="h-4 w-4" />
          ) : (
            <Columns2 className="h-4 w-4" />
          )}
          <span>{splitDirection === 'horizontal' ? 'Vertical' : 'Side-by-Side'}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle editor theme"
          title="Toggle light/dark editor theme"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          {settings.theme === 'vs-dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-400" />
          )}
          <span className="hidden sm:inline">
            {settings.theme === 'vs-dark' ? 'Light' : 'Dark'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open editor settings"
          title="Editor settings"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      </div>
    </header>
  );
}
