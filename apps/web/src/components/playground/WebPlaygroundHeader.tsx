'use client';

import Link from 'next/link';
import {
  Code2,
  Database,
  Download,
  Globe,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  RotateCcw,
  Sun,
  Terminal,
} from 'lucide-react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';

export function WebPlaygroundHeader() {
  const {
    html,
    css,
    js,
    autoRun,
    theme,
    isFullscreenPreview,
    runPreview,
    toggleAutoRun,
    resetPlayground,
    toggleTheme,
    toggleFullscreenPreview,
  } = useWebPlaygroundStore();

  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';

  const handleDownload = () => {
    const bundle = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CodeOrbit Web Project</title>
  <style>
${css}
  </style>
</head>
<body>
${html}
  <script>
${js}
  </script>
</body>
</html>`;
    const blob = new Blob([bundle], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="text-base font-bold tracking-tight text-white">
              {appName}
            </span>
            <span className="ml-2 hidden rounded border border-sky-700/50 bg-sky-950/80 px-2 py-0.5 text-xs font-medium text-sky-300 sm:inline-block">
              Web Playground
            </span>
          </div>
        </div>

        <nav
          aria-label="Workspace Switcher"
          className="hidden md:flex items-center gap-1 rounded-lg bg-slate-800/80 p-1"
        >
          <Link
            href="/compiler/python"
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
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
            aria-current="page"
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Web Playground</span>
          </Link>
        </nav>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={runPreview}
          title="Run Code (Ctrl+Enter)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Run</span>
        </button>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={toggleAutoRun}
            className="h-3.5 w-3.5 accent-indigo-500"
          />
          <span>Auto-run</span>
        </label>

        <button
          type="button"
          onClick={resetPlayground}
          aria-label="Reset playground"
          title="Reset to Hello World"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          aria-label="Download HTML"
          title="Download combined index.html"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Download</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle editor theme"
          className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
        >
          {theme === 'vs-dark' ? (
            <Sun className="h-4 w-4 text-amber-400" />
          ) : (
            <Moon className="h-4 w-4 text-indigo-400" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleFullscreenPreview}
          aria-label="Toggle fullscreen preview"
          title={isFullscreenPreview ? 'Exit fullscreen preview' : 'Fullscreen preview'}
          className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
        >
          {isFullscreenPreview ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </button>
      </div>
    </header>
  );
}
