'use client';

import { create } from 'zustand';
import {
  VISUALIZER_EXAMPLES,
  VisualizeResponse,
  VisualizerLanguage,
} from '@codeorbit/shared';

interface VisualizerState {
  language: VisualizerLanguage;
  codeByLanguage: Record<VisualizerLanguage, string>;
  trace: VisualizeResponse | null;
  currentStepIndex: number;
  isTracing: boolean;
  isPlaying: boolean;
  speedMs: number;
  theme: 'vs-dark' | 'light';
  error: string | null;

  setLanguage: (lang: VisualizerLanguage) => void;
  setCode: (code: string) => void;
  loadExample: (code: string) => void;
  toggleTheme: () => void;
  setSpeedMs: (ms: number) => void;
  runTrace: () => Promise<void>;
  play: () => void;
  pause: () => void;
  stepInto: () => void;
  stepBack: () => void;
  stepOver: () => void;
  stepOut: () => void;
  resetPlayback: () => void;
  jumpToStep: (idx: number) => void;
}

const INITIAL_CODE: Record<VisualizerLanguage, string> = {
  python: VISUALIZER_EXAMPLES.python[6].code, // Recursion (Factorial) default
  javascript: VISUALIZER_EXAMPLES.javascript[6].code,
};

export const useVisualizerStore = create<VisualizerState>((set, get) => ({
  language: 'python',
  codeByLanguage: { ...INITIAL_CODE },
  trace: null,
  currentStepIndex: 0,
  isTracing: false,
  isPlaying: false,
  speedMs: 700,
  theme: 'vs-dark',
  error: null,

  setLanguage: (language) =>
    set({
      language,
      trace: null,
      currentStepIndex: 0,
      isPlaying: false,
      error: null,
    }),

  setCode: (code) =>
    set((s) => ({
      codeByLanguage: { ...s.codeByLanguage, [s.language]: code },
    })),

  loadExample: (code) =>
    set((s) => ({
      codeByLanguage: { ...s.codeByLanguage, [s.language]: code },
      trace: null,
      currentStepIndex: 0,
      isPlaying: false,
      error: null,
    })),

  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'vs-dark' ? 'light' : 'vs-dark' })),

  setSpeedMs: (speedMs) => set({ speedMs }),

  runTrace: async () => {
    const { language, codeByLanguage, isTracing } = get();
    if (isTracing) return;
    const sourceCode = codeByLanguage[language] || '';
    if (!sourceCode.trim()) {
      set({ error: 'Source code cannot be empty.' });
      return;
    }

    set({ isTracing: true, isPlaying: false, error: null });
    try {
      const res = await fetch('/api/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, sourceCode, stdin: '' }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({
          isTracing: false,
          error: data.error || 'Failed to generate execution trace.',
        });
        return;
      }

      set({
        trace: data as VisualizeResponse,
        currentStepIndex: 0,
        isTracing: false,
        error: null,
      });
    } catch {
      set({
        isTracing: false,
        error: 'Network error while generating execution trace.',
      });
    }
  },

  play: () => {
    const { trace, currentStepIndex } = get();
    if (!trace || trace.events.length === 0) return;
    if (currentStepIndex >= trace.events.length - 1) {
      set({ currentStepIndex: 0, isPlaying: true });
    } else {
      set({ isPlaying: true });
    }
  },

  pause: () => set({ isPlaying: false }),

  stepInto: () => {
    const { trace, currentStepIndex } = get();
    if (!trace) return;
    if (currentStepIndex < trace.events.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1, isPlaying: false });
    } else {
      set({ isPlaying: false });
    }
  },

  stepBack: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1, isPlaying: false });
    }
  },

  stepOver: () => {
    const { trace, currentStepIndex } = get();
    if (!trace || currentStepIndex >= trace.events.length - 1) return;
    const curDepth = trace.events[currentStepIndex].callStack.length;
    for (let i = currentStepIndex + 1; i < trace.events.length; i++) {
      if (trace.events[i].callStack.length <= curDepth) {
        set({ currentStepIndex: i, isPlaying: false });
        return;
      }
    }
    set({ currentStepIndex: trace.events.length - 1, isPlaying: false });
  },

  stepOut: () => {
    const { trace, currentStepIndex } = get();
    if (!trace || currentStepIndex >= trace.events.length - 1) return;
    const curDepth = trace.events[currentStepIndex].callStack.length;
    if (curDepth === 0) {
      set({ currentStepIndex: trace.events.length - 1, isPlaying: false });
      return;
    }
    for (let i = currentStepIndex + 1; i < trace.events.length; i++) {
      if (trace.events[i].callStack.length < curDepth) {
        set({ currentStepIndex: i, isPlaying: false });
        return;
      }
    }
    set({ currentStepIndex: trace.events.length - 1, isPlaying: false });
  },

  resetPlayback: () => set({ currentStepIndex: 0, isPlaying: false }),

  jumpToStep: (idx) => {
    const { trace } = get();
    if (!trace) return;
    const clamped = Math.max(0, Math.min(idx, trace.events.length - 1));
    set({ currentStepIndex: clamped, isPlaying: false });
  },
}));
