'use client';

import { Layers } from 'lucide-react';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

export function CallStackPanel() {
  const { trace, currentStepIndex } = useVisualizerStore();
  const activeEvent = trace?.events[currentStepIndex];
  const stack = activeEvent?.callStack ?? [];

  return (
    <section
      aria-label="Call Stack"
      className="flex flex-col rounded-lg border border-slate-800 bg-slate-900/70 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-indigo-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Call Stack ({stack.length})
          </span>
        </div>
      </div>

      {stack.length === 0 ? (
        <p className="p-3 text-xs text-slate-500">
          {trace ? 'Global / module scope (stack depth 0).' : 'No active call stack.'}
        </p>
      ) : (
        <div className="divide-y divide-slate-800/60">
          {[...stack].reverse().map((frame) => {
            const argEntries = Object.entries(frame.args);
            return (
              <div
                key={`${frame.depth}-${frame.functionName}`}
                className="px-3 py-2 text-xs"
              >
                <div className="flex items-center justify-between font-mono">
                  <span className="font-semibold text-indigo-300">
                    {frame.functionName}()
                  </span>
                  <span className="text-slate-400">
                    line {frame.line} · depth {frame.depth}
                  </span>
                </div>
                {argEntries.length > 0 && (
                  <div className="mt-1 font-mono text-[11px] text-slate-300">
                    Args:{' '}
                    {argEntries.map(([k, val]) => `${k}=${val}`).join(', ')}
                  </div>
                )}
                {frame.parentFunction && (
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Caller: {frame.parentFunction}()
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
