'use client';

import Editor from '@monaco-editor/react';
import { getLanguageConfig } from '@codeorbit/shared';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function CodeEditor() {
  const { activeLanguage, codeByLanguage, settings, setCode, runCode } =
    useCompilerStore();

  const langConfig = getLanguageConfig(activeLanguage);
  const value = codeByLanguage[activeLanguage] ?? '';

  return (
    <div className="relative flex-1 min-h-[280px] w-full overflow-hidden">
      <Editor
        height="100%"
        language={langConfig?.editorLanguage || 'plaintext'}
        value={value}
        theme={settings.theme}
        onChange={(val) => setCode(val ?? '')}
        onMount={(editor, monaco) => {
          editor.addCommand(
            monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
            () => {
              void runCode();
            }
          );
        }}
        options={{
          fontSize: settings.fontSize,
          wordWrap: settings.wordWrap,
          tabSize: settings.tabSize,
          minimap: { enabled: settings.minimap },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          folding: true,
          bracketPairColorization: { enabled: true },
          autoIndent: 'full',
          padding: { top: 12, bottom: 12 },
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
        }}
        loading={
          <div className="flex h-full items-center justify-center bg-slate-950 text-sm text-slate-400">
            Loading Monaco Editor...
          </div>
        }
      />
    </div>
  );
}
