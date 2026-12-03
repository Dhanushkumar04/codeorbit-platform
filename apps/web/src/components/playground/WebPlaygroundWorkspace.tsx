'use client';

import { useEffect } from 'react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';
import { WebPlaygroundHeader } from './WebPlaygroundHeader';
import { WebEditorPane } from './WebEditorPane';
import { WebPreviewPane } from './WebPreviewPane';
import { WebConsolePane } from './WebConsolePane';

export function WebPlaygroundWorkspace() {
  const { html, css, js, autoRun, isFullscreenPreview, runPreview } =
    useWebPlaygroundStore();

  useEffect(() => {
    if (!autoRun) return;
    const timer = setTimeout(() => {
      runPreview();
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, css, js, autoRun]);

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <WebPlaygroundHeader />

      <main className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {!isFullscreenPreview && (
          <div className="h-1/2 w-full border-b border-slate-800 md:h-full md:w-1/2 md:border-b-0 md:border-r overflow-hidden">
            <WebEditorPane />
          </div>
        )}

        <div
          className={`flex flex-col overflow-hidden ${
            isFullscreenPreview ? 'h-full w-full' : 'h-1/2 w-full md:h-full md:w-1/2'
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
