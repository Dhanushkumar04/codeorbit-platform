'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ExecuteResponse,
  LANGUAGE_REGISTRY,
  LanguageId,
  getLanguageConfig,
} from '@codeorbit/shared';
import { executeCodeRequest } from '../services/executeCode';

export type OutputTab = 'output' | 'errors' | 'input' | 'details';
export type SplitDirection = 'horizontal' | 'vertical';
export type EditorThemeMode = 'vs-dark' | 'light';

interface EditorSettings {
  theme: EditorThemeMode;
  fontSize: number;
  wordWrap: 'on' | 'off';
  tabSize: number;
  minimap: boolean;
}

interface CompilerState {
  activeLanguage: LanguageId;
  codeByLanguage: Record<LanguageId, string>;
  stdin: string;
  isRunning: boolean;
  result: ExecuteResponse | null;
  requestError: string | null;
  activeTab: OutputTab;
  splitDirection: SplitDirection;
  isFullscreen: boolean;
  isSettingsOpen: boolean;
  settings: EditorSettings;
  abortController: AbortController | null;

  setLanguage: (lang: LanguageId) => void;
  setCode: (code: string) => void;
  setStdin: (stdin: string) => void;
  clearStdin: () => void;
  clearOutput: () => void;
  resetCode: () => void;
  loadSample: (code: string, sampleStdin?: string) => void;
  setActiveTab: (tab: OutputTab) => void;
  setSplitDirection: (dir: SplitDirection) => void;
  toggleFullscreen: () => void;
  setSettingsOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<EditorSettings>) => void;
  toggleTheme: () => void;
  runCode: () => Promise<void>;
  stopExecution: () => void;
}

const INITIAL_CODE: Record<LanguageId, string> = {
  python: LANGUAGE_REGISTRY.python.starterCode,
  c: LANGUAGE_REGISTRY.c.starterCode,
  cpp: LANGUAGE_REGISTRY.cpp.starterCode,
  java: LANGUAGE_REGISTRY.java.starterCode,
  javascript: LANGUAGE_REGISTRY.javascript.starterCode,
  php: LANGUAGE_REGISTRY.php.starterCode,
  typescript: LANGUAGE_REGISTRY.typescript.starterCode,
  csharp: LANGUAGE_REGISTRY.csharp.starterCode,
  go: LANGUAGE_REGISTRY.go.starterCode,
  rust: LANGUAGE_REGISTRY.rust.starterCode,
};

export const useCompilerStore = create<CompilerState>()(
  persist(
    (set, get) => ({
      activeLanguage: 'python',
      codeByLanguage: { ...INITIAL_CODE },
      stdin: '',
      isRunning: false,
      result: null,
      requestError: null,
      activeTab: 'output',
      splitDirection: 'horizontal',
      isFullscreen: false,
      isSettingsOpen: false,
      abortController: null,
      settings: {
        theme: 'vs-dark',
        fontSize: 14,
        wordWrap: 'on',
        tabSize: 4,
        minimap: false,
      },

      setLanguage: (lang) => {
        set({
          activeLanguage: lang,
          requestError: null,
        });
      },

      setCode: (code) => {
        const lang = get().activeLanguage;
        set((state) => ({
          codeByLanguage: {
            ...state.codeByLanguage,
            [lang]: code,
          },
        }));
      },

      setStdin: (stdin) => set({ stdin }),
      clearStdin: () => set({ stdin: '' }),
      clearOutput: () => set({ result: null, requestError: null }),

      resetCode: () => {
        const lang = get().activeLanguage;
        const cfg = getLanguageConfig(lang);
        if (!cfg) return;
        set((state) => ({
          codeByLanguage: {
            ...state.codeByLanguage,
            [lang]: cfg.starterCode,
          },
          result: null,
          requestError: null,
        }));
      },

      loadSample: (code, sampleStdin) => {
        const lang = get().activeLanguage;
        set((state) => ({
          codeByLanguage: {
            ...state.codeByLanguage,
            [lang]: code,
          },
          stdin: sampleStdin !== undefined ? sampleStdin : state.stdin,
          result: null,
          requestError: null,
        }));
      },

      setActiveTab: (activeTab) => set({ activeTab }),
      setSplitDirection: (splitDirection) => set({ splitDirection }),
      toggleFullscreen: () => set((s) => ({ isFullscreen: !s.isFullscreen })),
      setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),
      toggleTheme: () =>
        set((s) => ({
          settings: {
            ...s.settings,
            theme: s.settings.theme === 'vs-dark' ? 'light' : 'vs-dark',
          },
        })),

      runCode: async () => {
        const state = get();
        if (state.isRunning) return;

        const sourceCode = state.codeByLanguage[state.activeLanguage] || '';
        if (!sourceCode.trim()) {
          set({
            requestError: 'Source code cannot be empty.',
            activeTab: 'errors',
          });
          return;
        }

        const controller = new AbortController();
        set({
          isRunning: true,
          requestError: null,
          abortController: controller,
        });

        try {
          const result = await executeCodeRequest(
            {
              language: state.activeLanguage,
              sourceCode,
              stdin: state.stdin,
            },
            controller.signal
          );

          const hasErrors =
            result.status === 'COMPILATION_ERROR' ||
            result.status === 'RUNTIME_ERROR' ||
            result.status === 'TIMEOUT' ||
            (result.stderr.length > 0 && result.stdout.length === 0);

          set({
            result,
            isRunning: false,
            abortController: null,
            activeTab: hasErrors ? 'errors' : 'output',
          });
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            set({
              isRunning: false,
              abortController: null,
              requestError: 'Execution cancelled by user.',
              activeTab: 'output',
            });
            return;
          }
          set({
            isRunning: false,
            abortController: null,
            requestError:
              err instanceof Error ? err.message : 'Unexpected execution error.',
            activeTab: 'errors',
          });
        }
      },

      stopExecution: () => {
        const controller = get().abortController;
        if (controller) {
          controller.abort();
        }
      },
    }),
    {
      name: 'codeorbit-compiler-prefs',
      partialize: (state) => ({
        settings: state.settings,
        splitDirection: state.splitDirection,
      }),
    }
  )
);
