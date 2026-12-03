'use client';

import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy, Sparkles, X } from 'lucide-react';
import {
  MULTI_FILE_TEMPLATES,
  getMonacoLanguageForPath,
} from '@codeorbit/shared';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';

export function MultiFileEditorPane() {
  const {
    files,
    openTabs,
    activeFile,
    dirtyFiles,
    isReadOnly,
    theme,
    fontSize,
    openFile,
    closeTab,
    setFileContent,
    setFontSize,
    loadTemplate,
    runPreview,
    saveProject,
  } = useWebPlaygroundStore();

  const [copied, setCopied] = useState(false);
  const currentContent = files[activeFile] ?? '';
  const editorLanguage = getMonacoLanguageForPath(activeFile);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleTemplateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    loadTemplate(id);
    e.target.value = '';
  };

  return (
    <div className="flex h-full flex-col bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-2 py-1.5">
        <div
          role="tablist"
          aria-label="Open Editor Tabs"
          className="flex flex-1 items-center gap-1 overflow-x-auto"
        >
          {openTabs.map((tabPath) => {
            const name = tabPath.split('/').pop() || tabPath;
            const isActive = activeFile === tabPath;
            const isDirty = dirtyFiles.includes(tabPath);
            return (
              <div
                key={tabPath}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-mono transition ${
                  isActive
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => openFile(tabPath)}
                  className="flex items-center gap-1"
                >
                  <span>{name}</span>
                  {isDirty && (
                    <span title="Unsaved changes" className="text-amber-400">
                      •
                    </span>
                  )}
                </button>
                {openTabs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => closeTab(tabPath)}
                    aria-label={`Close ${tabPath}`}
                    className="rounded p-0.5 text-slate-500 hover:bg-slate-700 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1">
            <Sparkles className="hidden h-3.5 w-3.5 text-indigo-400 sm:block" />
            <select
              aria-label="Load starter project"
              defaultValue=""
              onChange={handleTemplateSelect}
              className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none hover:border-indigo-500"
            >
              <option value="" disabled>
                Templates...
              </option>
              {MULTI_FILE_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.title}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Editor font size"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="hidden rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 sm:block"
          >
            {[12, 14, 16, 18].map((sz) => (
              <option key={sz} value={sz}>
                {sz}px
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy current file"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[240px]">
        <Editor
          height="100%"
          path={activeFile}
          language={editorLanguage}
          value={currentContent}
          theme={theme}
          onChange={(val) => setFileContent(activeFile, val ?? '')}
          onMount={(editor, monaco) => {
            editor.addCommand(
              monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
              () => {
                runPreview();
              }
            );
            editor.addCommand(
              monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
              () => {
                void saveProject();
              }
            );
          }}
          options={{
            readOnly: isReadOnly,
            fontSize,
            minimap: { enabled: false },
            automaticLayout: true,
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            wordWrap: 'on',
            tabSize: 2,
            padding: { top: 10, bottom: 10 },
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          }}
          loading={
            <div className="flex h-full items-center justify-center bg-slate-950 text-sm text-slate-400">
              Loading Editor...
            </div>
          }
        />
      </div>
    </div>
  );
}
