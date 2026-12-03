'use client';

import {
  ArrowDownToLine,
  ArrowRightFromLine,
  ArrowUpFromLine,
  ChevronLeft,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

export function VisualizerToolbar() {
  const {
    trace,
    currentStepIndex,
    isTracing,
    isPlaying,
    speedMs,
    runTrace,
    play,
    pause,
    stepInto,
    stepBack,
    stepOver,
    stepOut,
    resetPlayback,
    jumpToStep,
    setSpeedMs,
  } = useVisualizerStore();

  const totalEvents = trace?.events.length ?? 0;
  const hasTrace = totalEvents > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-2 text-slate-200">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => void runTrace()}
          disabled={isTracing}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 disabled:opacity-50"
        >
          {isTracing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Zap className="h-3.5 w-3.5" />
          )}
          <span>{isTracing ? 'Tracing...' : 'Run / Trace'}</span>
        </button>

        <div className="mx-1 h-4 w-px bg-slate-700" />

        {isPlaying ? (
          <button
            type="button"
            onClick={pause}
            aria-label="Pause"
            className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-amber-500"
          >
            <Pause className="h-3.5 w-3.5" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={play}
            disabled={!hasTrace}
            aria-label="Play"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Play</span>
          </button>
        )}

        <button
          type="button"
          onClick={stepBack}
          disabled={!hasTrace || currentStepIndex <= 0}
          aria-label="Step Back"
          title="Step Back"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs hover:bg-slate-700 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Back</span>
        </button>

        <button
          type="button"
          onClick={stepOver}
          disabled={!hasTrace || currentStepIndex >= totalEvents - 1}
          aria-label="Step Over"
          title="Step Over"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs hover:bg-slate-700 disabled:opacity-40"
        >
          <ArrowRightFromLine className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Step Over</span>
        </button>

        <button
          type="button"
          onClick={stepInto}
          disabled={!hasTrace || currentStepIndex >= totalEvents - 1}
          aria-label="Step Into"
          title="Step Into"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs hover:bg-slate-700 disabled:opacity-40"
        >
          <ArrowDownToLine className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Step Into</span>
        </button>

        <button
          type="button"
          onClick={stepOut}
          disabled={!hasTrace || currentStepIndex >= totalEvents - 1}
          aria-label="Step Out"
          title="Step Out"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs hover:bg-slate-700 disabled:opacity-40"
        >
          <ArrowUpFromLine className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Step Out</span>
        </button>

        <button
          type="button"
          onClick={resetPlayback}
          disabled={!hasTrace}
          aria-label="Reset playback"
          title="Reset to step 1"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1.5 text-xs hover:bg-slate-700 disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs">
          <label htmlFor="viz-speed" className="text-slate-400">
            Speed
          </label>
          <select
            id="viz-speed"
            aria-label="Playback speed"
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200"
          >
            <option value={1200}>0.5x</option>
            <option value={700}>1x</option>
            <option value={350}>2x</option>
            <option value={150}>4x</option>
          </select>
        </div>

        {hasTrace && (
          <div className="flex items-center gap-2 text-xs">
            <input
              type="range"
              aria-label="Execution timeline"
              min={0}
              max={Math.max(0, totalEvents - 1)}
              value={currentStepIndex}
              onChange={(e) => jumpToStep(Number(e.target.value))}
              className="w-28 sm:w-40 accent-indigo-500"
            />
            <span className="font-mono text-slate-300">
              Step {currentStepIndex + 1} / {totalEvents}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
