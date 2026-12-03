'use client';

import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, Terminal } from 'lucide-react';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';
import { VisualizerHeader } from './VisualizerHeader';
import { VisualizerToolbar } from './VisualizerToolbar';
import { VisualizerEditor } from './VisualizerEditor';
import { VariableInspector } from './VariableInspector';
import { CallStackPanel } from './CallStackPanel';

export function VisualizerWorkspace() {
  const {
    trace,
    currentStepIndex,
    isPlaying,
    speedMs,
    error,
    setLanguage,
    loadExample,
    stepInto,
  } = useVisualizerStore();

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('codeorbit_visualizer_handoff');
      if (!raw) return;
      sessionStorage.removeItem('codeorbit_visualizer_handoff');
      const parsed = JSON.parse(raw) as { language?: string; code?: string };
      if (
        (parsed.language === 'python' || parsed.language === 'javascript') &&
        typeof parsed.code === 'string' &&
        parsed.code.trim().length > 0
      ) {
        setLanguage(parsed.language);
        loadExample(parsed.code);
      }
    } catch {
      // ignore storage errors
    }
  }, [setLanguage, loadExample]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      stepInto();
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, speedMs, stepInto]);

  const activeEvent = trace?.events[currentStepIndex];

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <VisualizerHeader />
      <VisualizerToolbar />

      <main className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* Left: Code Editor */}
        <section
          aria-label="Visualizer Source Editor"
          className="flex h-1/2 w-full flex-col border-b border-slate-800 md:h-full md:w-1/2 md:border-b-0 md:border-r"
        >
          <VisualizerEditor />
        </section>

        {/* Right: Step Explanation, Variables, Call Stack, Output */}
        <section
          aria-label="Execution State Panels"
          className="flex h-1/2 w-full flex-col gap-3 overflow-y-auto bg-slate-950 p-3 md:h-full md:w-1/2"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Step Explanation & Progress */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-slate-300">
                <Info className="h-3.5 w-3.5 text-indigo-400" />
                <span>Step Explanation</span>
              </span>
              {trace && (
                <span className="inline-flex items-center gap-1 font-mono text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {trace.status}
                    {trace.truncated ? ' (truncated at 250 events)' : ''}
                  </span>
                </span>
              )}
            </div>
            <p className="text-sm text-slate-100">
              {activeEvent?.explanation ||
                'Click Run / Trace to generate a real step-by-step execution trace.'}
            </p>
            {activeEvent?.error && (
              <p className="mt-2 rounded bg-rose-950/60 px-2 py-1 font-mono text-rose-300">
                {activeEvent.error}
              </p>
            )}
          </div>

          <VariableInspector />
          <CallStackPanel />

          {/* Program Output */}
          <div className="rounded-lg border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="flex items-center gap-1.5 border-b border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" />
              <span>Program Output</span>
            </div>
            <pre className="p-3 font-mono text-xs text-slate-200 whitespace-pre-wrap min-h-[52px]">
              {activeEvent?.output || (trace ? '(no output yet)' : '')}
            </pre>
          </div>
        </section>
      </main>
    </div>
  );
}
