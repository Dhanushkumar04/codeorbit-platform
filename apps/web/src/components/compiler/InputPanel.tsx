'use client';

import { Eraser } from 'lucide-react';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function InputPanel() {
  const { stdin, setStdin, clearStdin } = useCompilerStore();

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="stdin-textarea"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Standard Input (stdin)
        </label>
        <button
          type="button"
          onClick={clearStdin}
          disabled={!stdin}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40"
        >
          <Eraser className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>
      <textarea
        id="stdin-textarea"
        value={stdin}
        onChange={(e) => setStdin(e.target.value)}
        placeholder="Enter program input here (one line per input() / scanf() / cin)..."
        className="flex-1 min-h-[140px] w-full resize-none rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
      />
      <p className="text-xs text-slate-500">
        Input is preserved across runs until cleared.
      </p>
    </div>
  );
}
