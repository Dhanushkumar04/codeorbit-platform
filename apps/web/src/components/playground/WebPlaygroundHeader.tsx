'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Check,
  Code2,
  Database,
  Download,
  GitFork,
  Globe,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  RotateCcw,
  Save,
  Share2,
  Sun,
  Terminal,
  Upload,
} from 'lucide-react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';
import {
  exportProjectToZipBlob,
  importProjectFromZip,
} from '@/lib/playground/zipProject';

export function WebPlaygroundHeader() {
  const {
    projectId,
    projectTitle,
    visibility,
    isReadOnly,
    isSaving,
    files,
    autoRun,
    theme,
    isFullscreenPreview,
    setProjectTitle,
    setVisibility,
    runPreview,
    toggleAutoRun,
    resetPlayground,
    toggleTheme,
    toggleFullscreenPreview,
    saveProject,
    forkProject,
    importFiles,
  } = useWebPlaygroundStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const appName = process.env.NEXT_PUBLIC_APP_NAME || 'CodeOrbit';

  const handleExportZip = async () => {
    const blob = await exportProjectToZipBlob(files);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(projectTitle || 'codeorbit-project').toLowerCase().replace(/[^a-z0-9-_]+/g, '-')}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const { files: imported } = await importProjectFromZip(buf);
      const baseName = file.name.replace(/\.zip$/i, '');
      importFiles(imported, baseName);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to import ZIP');
    } finally {
      e.target.value = '';
    }
  };

  const handleShare = async () => {
    let id = projectId;
    if (!id) {
      const saved = await saveProject();
      if (!saved.ok || !saved.id) return;
      id = saved.id;
    }
    const shareUrl = `${window.location.origin}/playground/web/project/${id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2 text-slate-100">
      <div className="flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2 hover:opacity-90">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
            <Code2 className="h-5 w-5" />
          </div>
          <span className="hidden text-base font-bold tracking-tight text-white sm:inline">
            {appName}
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
            aria-current="page"
            className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Web</span>
          </Link>
          <Link
            href="/visualizer"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Visualizer</span>
          </Link>
        </nav>

        <input
          type="text"
          aria-label="Project title"
          value={projectTitle}
          disabled={isReadOnly}
          onChange={(e) => setProjectTitle(e.target.value)}
          className="w-36 sm:w-44 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-slate-100 outline-none focus:border-indigo-500 disabled:opacity-60"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={runPreview}
          title="Run Code (Ctrl+Enter)"
          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Run</span>
        </button>

        <label className="hidden sm:inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-200">
          <input
            type="checkbox"
            checked={autoRun}
            onChange={toggleAutoRun}
            className="h-3.5 w-3.5 accent-indigo-500"
          />
          <span>Auto</span>
        </label>

        {isReadOnly ? (
          <button
            type="button"
            onClick={forkProject}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <GitFork className="h-3.5 w-3.5" />
            <span>Fork to Edit</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => void saveProject()}
              disabled={isSaving}
              aria-label="Save project"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setVisibility(
                  visibility === 'PUBLIC_READONLY' ? 'PRIVATE' : 'PUBLIC_READONLY'
                )
              }
              title={`Visibility: ${visibility}`}
              aria-label="Toggle project visibility"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              {visibility === 'PRIVATE' ? (
                <Lock className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Globe className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span className="hidden xl:inline">
                {visibility === 'PRIVATE' ? 'Private' : 'Public'}
              </span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => void handleShare()}
          aria-label="Share project"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
        >
          {shareCopied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Share2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{shareCopied ? 'Link Copied' : 'Share'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleExportZip()}
          aria-label="Download ZIP"
          title="Download project as ZIP"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
        </button>

        {!isReadOnly && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              onChange={(e) => void handleImportZip(e)}
              className="hidden"
              aria-label="Import ZIP file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Import ZIP"
              title="Import project ZIP"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={resetPlayground}
          aria-label="Reset playground"
          title="Reset project"
          className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle editor theme"
          className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
        >
          {theme === 'vs-dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-indigo-400" />
          )}
        </button>

        <button
          type="button"
          onClick={toggleFullscreenPreview}
          aria-label="Toggle fullscreen preview"
          className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-200 hover:bg-slate-700"
        >
          {isFullscreenPreview ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
