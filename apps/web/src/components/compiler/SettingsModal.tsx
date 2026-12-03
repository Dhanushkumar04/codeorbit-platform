'use client';

import { X } from 'lucide-react';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function SettingsModal() {
  const { isSettingsOpen, setSettingsOpen, settings, updateSettings } =
    useCompilerStore();

  if (!isSettingsOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editor Settings"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-semibold">Editor Settings</h2>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <label htmlFor="setting-theme" className="text-slate-300">
              Editor Theme
            </label>
            <select
              id="setting-theme"
              value={settings.theme}
              onChange={(e) =>
                updateSettings({ theme: e.target.value as 'vs-dark' | 'light' })
              }
              className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-slate-100"
            >
              <option value="vs-dark">Dark (VS Dark)</option>
              <option value="light">Light</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="setting-font-size" className="text-slate-300">
              Font Size ({settings.fontSize}px)
            </label>
            <input
              id="setting-font-size"
              type="range"
              min={12}
              max={24}
              value={settings.fontSize}
              onChange={(e) =>
                updateSettings({ fontSize: Number(e.target.value) })
              }
              className="w-36 accent-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="setting-tab-size" className="text-slate-300">
              Tab Size
            </label>
            <select
              id="setting-tab-size"
              value={settings.tabSize}
              onChange={(e) =>
                updateSettings({ tabSize: Number(e.target.value) })
              }
              className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-slate-100"
            >
              <option value={2}>2 spaces</option>
              <option value={4}>4 spaces</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="setting-word-wrap" className="text-slate-300">
              Word Wrap
            </label>
            <input
              id="setting-word-wrap"
              type="checkbox"
              checked={settings.wordWrap === 'on'}
              onChange={(e) =>
                updateSettings({ wordWrap: e.target.checked ? 'on' : 'off' })
              }
              className="h-4 w-4 accent-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="setting-minimap" className="text-slate-300">
              Minimap
            </label>
            <input
              id="setting-minimap"
              type="checkbox"
              checked={settings.minimap}
              onChange={(e) => updateSettings({ minimap: e.target.checked })}
              className="h-4 w-4 accent-indigo-500"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
