'use client';

import { useEffect } from 'react';
import { Trash2 } from 'lucide-react';
import { LanguageId, getLanguageConfig } from '@codeorbit/shared';
import {
  OutputTab,
  useCompilerStore,
} from '@/features/compiler/store/useCompilerStore';
import { CompilerHeader } from './CompilerHeader';
import { EditorToolbar } from './EditorToolbar';
import { CodeEditor } from './CodeEditor';
import { InputPanel } from './InputPanel';
import { OutputPanel } from './OutputPanel';
import { ErrorPanel } from './ErrorPanel';
import { ExecutionStatus } from './ExecutionStatus';
import { SettingsModal } from './SettingsModal';

interface CompilerWorkspaceProps {
  initialLanguage: LanguageId;
}

export function CompilerWorkspace({ initialLanguage }: CompilerWorkspaceProps) {
  const {
    activeLanguage,
    setLanguage,
    activeTab,
    setActiveTab,
    splitDirection,
    isFullscreen,
    result,
    clearOutput,
  } = useCompilerStore();

  useEffect(() => {
    setLanguage(initialLanguage);
  }, [initialLanguage, setLanguage]);

  const langConfig = getLanguageConfig(activeLanguage);

  const tabs: { id: OutputTab; label: string }[] = [
    { id: 'output', label: 'Output' },
    { id: 'errors', label: 'Errors' },
    { id: 'input', label: 'Input (stdin)' },
    { id: 'details', label: 'Details' },
  ];

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <CompilerHeader activeLanguage={activeLanguage} />

      <main
        className={`flex flex-1 overflow-hidden ${
          splitDirection === 'vertical'
            ? 'flex-col'
            : 'flex-col md:flex-row'
        }`}
      >
        {/* Editor Pane */}
        <section
          aria-label="Code Editor"
          className={`flex flex-col border-slate-800 ${
            isFullscreen
              ? 'w-full h-full'
              : splitDirection === 'vertical'
                ? 'h-1/2 w-full border-b'
                : 'h-1/2 md:h-full md:w-1/2 border-b md:border-b-0 md:border-r'
          }`}
        >
          <EditorToolbar />
          <CodeEditor />
        </section>

        {/* Output & Input Pane */}
        {!isFullscreen && (
          <section
            aria-label="Execution Output and Input"
            className={`flex flex-col bg-slate-900/60 ${
              splitDirection === 'vertical'
                ? 'h-1/2 w-full'
                : 'h-1/2 md:h-full md:w-1/2'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-1.5">
              <div role="tablist" className="flex items-center gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      activeTab === tab.id
                        ? 'bg-slate-800 text-white shadow-xs'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <ExecutionStatus />
                <button
                  type="button"
                  onClick={clearOutput}
                  title="Clear output"
                  aria-label="Clear output"
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto">
              {activeTab === 'output' && <OutputPanel />}
              {activeTab === 'errors' && <ErrorPanel />}
              {activeTab === 'input' && <InputPanel />}
              {activeTab === 'details' && (
                <div className="p-4 text-sm text-slate-300 space-y-2">
                  <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-slate-900 p-3 text-xs">
                    <span className="text-slate-400">Language</span>
                    <span className="font-mono">{langConfig?.displayName}</span>
                    <span className="text-slate-400">Runtime</span>
                    <span className="font-mono">{langConfig?.runtimeVersion}</span>
                    <span className="text-slate-400">Execution Mode</span>
                    <span className="font-mono">{langConfig?.executionMode}</span>
                    <span className="text-slate-400">Status</span>
                    <span className="font-mono">{result?.status ?? 'Not run'}</span>
                    <span className="text-slate-400">Exit Code</span>
                    <span className="font-mono">{result?.exitCode ?? '—'}</span>
                    <span className="text-slate-400">Execution Time</span>
                    <span className="font-mono">
                      {result?.executionTimeMs !== null && result?.executionTimeMs !== undefined
                        ? `${result.executionTimeMs} ms`
                        : '—'}
                    </span>
                    <span className="text-slate-400">Memory</span>
                    <span className="font-mono">
                      {result?.memoryKb !== null && result?.memoryKb !== undefined
                        ? `${result.memoryKb} KB`
                        : '—'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <SettingsModal />
    </div>
  );
}
