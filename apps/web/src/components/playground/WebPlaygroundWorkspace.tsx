'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';
import { WebPlaygroundHeader } from './WebPlaygroundHeader';
import { FileExplorer } from './FileExplorer';
import { MultiFileEditorPane } from './MultiFileEditorPane';
import { WebPreviewPane } from './WebPreviewPane';
import { WebConsolePane } from './WebConsolePane';

export function WebPlaygroundWorkspace() {
  const {
    files,
    autoRun,
    isFullscreenPreview,
    statusBanner,
    clearBanner,
    runPreview,
  } = useWebPlaygroundStore();

  useEffect(() => {
    if (!autoRun) return;
    const timer = setTimeout(() => {
      runPreview();
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, autoRun]);

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <WebPlaygroundHeader />

      {statusBanner && (
        <div className="flex items-center justify-between border-b border-indigo-500/30 bg-indigo-950/60 px-4 py-1.5 text-xs text-indigo-200">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={clearBanner}
            aria-label="Dismiss status"
            className="rounded p-0.5 hover:bg-indigo-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <main className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {!isFullscreenPreview && (
          <>
            <div className="h-44 w-full shrink-0 md:h-full md:w-56 overflow-hidden">
              <FileExplorer />
            </div>

            <div className="h-1/2 w-full border-b border-slate-800 md:h-full md:flex-1 md:border-b-0 md:border-r overflow-hidden">
              <MultiFileEditorPane />
            </div>
          </>
        )}

        <div
          className={`flex flex-col overflow-hidden ${
            isFullscreenPreview
              ? 'h-full w-full'
              : 'h-1/2 w-full md:h-full md:w-[42%]'
          }`}
        >
          <div className="flex-1 min-h-0 overflow-hidden">
            <WebPreviewPane />
          </div>
          <div className="h-40 shrink-0 overflow-hidden">
            <WebConsolePane />
          </div>
        </div>
      </main>
    </div>
  );
}
