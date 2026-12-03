'use client';

import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { WEB_PLAYGROUND_TEMPLATES } from '@codeorbit/shared';
import {
  WebEditorTab,
  useWebPlaygroundStore,
} from '@/features/playground/store/useWebPlaygroundStore';

const TABS: { id: WebEditorTab; label: string; file: string }[] = [
  { id: 'html', label: 'HTML', file: 'index.html' },
  { id: 'css', label: 'CSS', file: 'styles.css' },
  { id: 'javascript', label: 'JavaScript', file: 'script.js' },
];

export function WebEditorPane() {
  const {
    activeTab,
    html,
    css,
    js,
    theme,
    fontSize,
    setActiveTab,
    setHtml,
    setCss,
    setJs,
    setFontSize,
    loadTemplate,
    runPreview,
  } = useWebPlaygroundStore();

  const [copied, setCopied] = useState(false);

  const currentCode =
    activeTab === 'html' ? html : activeTab === 'css' ? css : js;

  const handleChange = (val: string | undefined) => {
    const next = val ?? '';
    if (activeTab === 'html') setHtml(next);
    else if (activeTab === 'css') setCss(next);
    else setJs(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-1.5">
        <div role="tablist" aria-label="Web Editor Tabs" className="flex items-center gap-1">
          {TABS.map((tab) => (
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

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Sparkles className="hidden h-3.5 w-3.5 text-indigo-400 sm:block" />
            <select
              aria-label="Load web template"
              defaultValue=""
              onChange={handleTemplateSelect}
              className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none hover:border-indigo-500"
            >
              <option value="" disabled>
                Templates...
              </option>
              {WEB_PLAYGROUND_TEMPLATES.map((tpl) => (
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
            aria-label={`Copy ${activeTab}`}
            title={`Copy ${activeTab.toUpperCase()}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[240px]">
        <Editor
          height="100%"
          language={activeTab}
          value={currentCode}
          theme={theme}
          onChange={handleChange}
          onMount={(editor, monaco) => {
            editor.addCommand(
              monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
              () => {
                runPreview();
              }
            );
          }}
          options={{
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
