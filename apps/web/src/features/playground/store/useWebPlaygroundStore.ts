'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { WEB_PLAYGROUND_TEMPLATES } from '@codeorbit/shared';

export type WebEditorTab = 'html' | 'css' | 'javascript';
export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface ConsoleEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  message: string;
  timestamp: number;
}

interface WebPlaygroundState {
  activeTab: WebEditorTab;
  html: string;
  css: string;
  js: string;
  committedHtml: string;
  committedCss: string;
  committedJs: string;
  autoRun: boolean;
  viewport: ViewportMode;
  isFullscreenPreview: boolean;
  theme: 'vs-dark' | 'light';
  fontSize: number;
  channelId: string;
  runNonce: number;
  logs: ConsoleEntry[];

  setActiveTab: (tab: WebEditorTab) => void;
  setHtml: (html: string) => void;
  setCss: (css: string) => void;
  setJs: (js: string) => void;
  runPreview: () => void;
  refreshPreview: () => void;
  toggleAutoRun: () => void;
  setViewport: (mode: ViewportMode) => void;
  toggleFullscreenPreview: () => void;
  toggleTheme: () => void;
  setFontSize: (size: number) => void;
  loadTemplate: (templateId: string) => void;
  resetPlayground: () => void;
  appendLog: (entry: Omit<ConsoleEntry, 'id'>) => void;
  clearLogs: () => void;
}

const DEFAULT_TEMPLATE = WEB_PLAYGROUND_TEMPLATES[0];

function makeChannelId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `ch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useWebPlaygroundStore = create<WebPlaygroundState>()(
  persist(
    (set, get) => ({
      activeTab: 'html',
      html: DEFAULT_TEMPLATE.html,
      css: DEFAULT_TEMPLATE.css,
      js: DEFAULT_TEMPLATE.js,
      committedHtml: DEFAULT_TEMPLATE.html,
      committedCss: DEFAULT_TEMPLATE.css,
      committedJs: DEFAULT_TEMPLATE.js,
      autoRun: true,
      viewport: 'desktop',
      isFullscreenPreview: false,
      theme: 'vs-dark',
      fontSize: 14,
      channelId: makeChannelId(),
      runNonce: 1,
      logs: [],

      setActiveTab: (activeTab) => set({ activeTab }),
      setHtml: (html) => set({ html }),
      setCss: (css) => set({ css }),
      setJs: (js) => set({ js }),

      runPreview: () => {
        const { html, css, js, runNonce } = get();
        set({
          committedHtml: html,
          committedCss: css,
          committedJs: js,
          channelId: makeChannelId(),
          runNonce: runNonce + 1,
          logs: [],
        });
      },

      refreshPreview: () => {
        const { runNonce } = get();
        set({
          channelId: makeChannelId(),
          runNonce: runNonce + 1,
          logs: [],
        });
      },

      toggleAutoRun: () => set((s) => ({ autoRun: !s.autoRun })),
      setViewport: (viewport) => set({ viewport }),
      toggleFullscreenPreview: () =>
        set((s) => ({ isFullscreenPreview: !s.isFullscreenPreview })),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'vs-dark' ? 'light' : 'vs-dark' })),
      setFontSize: (fontSize) => set({ fontSize }),

      loadTemplate: (templateId) => {
        const tpl = WEB_PLAYGROUND_TEMPLATES.find((t) => t.id === templateId);
        if (!tpl) return;
        set((s) => ({
          html: tpl.html,
          css: tpl.css,
          js: tpl.js,
          committedHtml: tpl.html,
          committedCss: tpl.css,
          committedJs: tpl.js,
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
        }));
      },

      resetPlayground: () => {
        set((s) => ({
          html: DEFAULT_TEMPLATE.html,
          css: DEFAULT_TEMPLATE.css,
          js: DEFAULT_TEMPLATE.js,
          committedHtml: DEFAULT_TEMPLATE.html,
          committedCss: DEFAULT_TEMPLATE.css,
          committedJs: DEFAULT_TEMPLATE.js,
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
        }));
      },

      appendLog: (entry) =>
        set((s) => ({
          logs: [
            ...s.logs.slice(-199),
            { ...entry, id: `${entry.timestamp}-${Math.random().toString(36).slice(2, 7)}` },
          ],
        })),

      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'codeorbit-web-playground',
      partialize: (state) => ({
        html: state.html,
        css: state.css,
        js: state.js,
        autoRun: state.autoRun,
        theme: state.theme,
        fontSize: state.fontSize,
      }),
    }
  )
);
