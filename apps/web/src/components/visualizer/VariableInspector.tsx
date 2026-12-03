'use client';

import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

export function VariableInspector() {
  const { trace, currentStepIndex } = useVisualizerStore();
  const activeEvent = trace?.events[currentStepIndex];
  const variables = activeEvent?.variables ?? [];

  return (
    <section
      aria-label="Variable Inspector"
      className="flex flex-col rounded-lg border border-slate-800 bg-slate-900/70 overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-1.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Variables ({variables.length})
        </span>
        {activeEvent && (
          <span className="font-mono text-[11px] text-slate-400">
            Scope: {activeEvent.scope}
          </span>
        )}
      </div>

      {variables.length === 0 ? (
        <p className="p-3 text-xs text-slate-500">
          {trace
            ? 'No active user variables at this step.'
            : 'Click Run / Trace to inspect variables.'}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400">
                <th className="px-3 py-1.5 font-medium">Name</th>
                <th className="px-3 py-1.5 font-medium">Value</th>
                <th className="px-3 py-1.5 font-medium">Type</th>
                <th className="px-3 py-1.5 font-medium">Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {variables.map((v) => (
                <tr
                  key={`${v.scope}:${v.name}`}
                  className={
                    v.changed ? 'bg-amber-500/15 text-amber-200' : 'text-slate-200'
                  }
                >
                  <td className="px-3 py-1.5 font-semibold">{v.name}</td>
                  <td className="px-3 py-1.5 break-all">{v.value}</td>
                  <td className="px-3 py-1.5 text-slate-400">{v.type}</td>
                  <td className="px-3 py-1.5 text-slate-400">{v.scope}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
