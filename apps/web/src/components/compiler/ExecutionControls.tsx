'use client';

import { Play, Square } from 'lucide-react';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function ExecutionControls() {
  const { isRunning, runCode, stopExecution } = useCompilerStore();

  return (
    <div className="flex items-center gap-2">
      {isRunning ? (
        <button
          type="button"
          onClick={stopExecution}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/40"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>Stop</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={runCode}
          title="Run code (Ctrl+Enter)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Run</span>
        </button>
      )}
    </div>
  );
}
