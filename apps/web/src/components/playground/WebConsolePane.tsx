'use client';

import { Terminal, Trash2 } from 'lucide-react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';

export function WebConsolePane() {
  const { logs, clearLogs } = useWebPlaygroundStore();

  return (
    <section
      aria-label="Browser Console Output"
      className="flex h-full flex-col border-t border-slate-800 bg-slate-950 text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          <span>Console ({logs.length})</span>
        </div>

        <button
          type="button"
          onClick={clearLogs}
          aria-label="Clear console"
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 font-mono text-xs space-y-1">
        {logs.length === 0 ? (
          <p className="px-1 py-1 text-slate-500">
            Console output and runtime errors will appear here.
          </p>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className={`rounded px-2 py-1 ${
                entry.level === 'error'
                  ? 'bg-rose-950/50 text-rose-300 border border-rose-500/30'
                  : entry.level === 'warn'
                    ? 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                    : 'text-slate-200 border-b border-slate-800/50'
              }`}
            >
              <span className="mr-2 uppercase text-[10px] opacity-70">
                [{entry.level}]
              </span>
              <span className="whitespace-pre-wrap break-words">
                {entry.message}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
