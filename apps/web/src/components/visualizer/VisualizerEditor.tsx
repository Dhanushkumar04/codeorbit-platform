'use client';

import { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

export function VisualizerEditor() {
  const { language, codeByLanguage, theme, trace, currentStepIndex, setCode } =
    useVisualizerStore();

  const editorRef = useRef<{
    deltaDecorations: (old: string[], decs: unknown[]) => string[];
    revealLineInCenter: (line: number) => void;
  } | null>(null);
  const monacoRef = useRef<{
    Range: new (a: number, b: number, c: number, d: number) => unknown;
  } | null>(null);
  const decorationsRef = useRef<string[]>([]);

  const code = codeByLanguage[language] ?? '';
  const activeEvent = trace?.events[currentStepIndex];
  const activeLine = activeEvent?.line ?? null;

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    if (!activeLine) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
      return;
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
      {
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: 'bg-indigo-500/25 border-l-2 border-indigo-400',
          glyphMarginClassName: 'bg-indigo-500',
        },
      },
    ]);
    editor.revealLineInCenter(activeLine);
  }, [activeLine]);

  return (
    <div className="relative flex-1 min-h-[260px]">
      <Editor
        height="100%"
        language={language}
        value={code}
        theme={theme}
        onChange={(val) => setCode(val ?? '')}
        onMount={(editor, monaco) => {
          editorRef.current = editor as unknown as typeof editorRef.current;
          monacoRef.current = monaco as unknown as typeof monacoRef.current;
        }}
        options={{
          fontSize: 14,
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          glyphMargin: true,
          padding: { top: 10, bottom: 10 },
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
        }}
        loading={
          <div className="flex h-full items-center justify-center bg-slate-950 text-sm text-slate-400">
            Loading Visualizer Editor...
          </div>
        }
      />
    </div>
  );
}
