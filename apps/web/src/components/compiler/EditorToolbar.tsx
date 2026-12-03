'use client';

import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { getLanguageConfig } from '@codeorbit/shared';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';
import { ExecutionControls } from './ExecutionControls';

export function EditorToolbar() {
  const {
    activeLanguage,
    codeByLanguage,
    isFullscreen,
    resetCode,
    loadSample,
    toggleFullscreen,
  } = useCompilerStore();

  const [copied, setCopied] = useState(false);
  const langConfig = getLanguageConfig(activeLanguage);
  const currentCode = codeByLanguage[activeLanguage] || '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownload = () => {
    if (!langConfig) return;
    const blob = new Blob([currentCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = langConfig.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSampleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sampleId = e.target.value;
    if (!sampleId || !langConfig) return;
    const sample = langConfig.samples.find((s) => s.id === sampleId);
    if (sample) {
      loadSample(sample.code, sample.stdin);
    }
    e.target.value = '';
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-2 text-slate-200">
      <div className="flex items-center gap-2">
        <span className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs font-medium text-slate-200 border border-slate-700">
          {langConfig?.fileName || 'main'}
        </span>

        {langConfig && langConfig.samples.length > 0 && (
          <div className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-indigo-400 hidden sm:block" />
            <select
              aria-label="Load sample program"
              defaultValue=""
              onChange={handleSampleChange}
              className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none hover:border-indigo-500 focus:border-indigo-500"
            >
              <option value="" disabled>
                Samples...
              </option>
              {langConfig.samples.map((sample) => (
                <option key={sample.id} value={sample.id}>
                  {sample.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <ExecutionControls />

        <div className="mx-1 h-4 w-px bg-slate-700" />

        <button
          type="button"
          onClick={resetCode}
          title="Reset to starter code"
          aria-label="Reset code"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          title="Copy code"
          aria-label="Copy code"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          title="Download source file"
          aria-label="Download code"
          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Download</span>
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen editor'}
          aria-label="Toggle fullscreen"
          className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800 p-1.5 text-slate-200 transition hover:bg-slate-700"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
