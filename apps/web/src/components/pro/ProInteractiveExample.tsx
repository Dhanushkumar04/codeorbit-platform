'use client';

import { useState } from 'react';
import Link from 'next/link';
import Editor from '@monaco-editor/react';
import {
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { ExecuteResponse, LanguageId } from '@codeorbit/shared';
import { executeCodeRequest } from '@/features/compiler/services/executeCode';

interface SqlExecutionResult {
  columns: string[];
  rows: unknown[][];
  rowCount: number;
  executionTimeMs: number;
}

interface ProInteractiveExampleProps {
  title: string;
  language: LanguageId | 'sql' | 'html';
  initialCode: string;
  expectedOutput: string;
  executable: boolean;
  stdin?: string;
}

export function ProInteractiveExample({
  title,
  language,
  initialCode,
  expectedOutput,
  executable,
  stdin: initialStdin = '',
}: ProInteractiveExampleProps) {
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [showStdin, setShowStdin] = useState(Boolean(initialStdin));
  const [isRunning, setIsRunning] = useState(false);
  const [execResult, setExecResult] = useState<ExecuteResponse | null>(null);
  const [sqlResult, setSqlResult] = useState<SqlExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const monacoLanguage =
    language === 'sql'
      ? 'sql'
      : language === 'html'
      ? 'html'
      : language === 'cpp'
      ? 'cpp'
      : language;

  const handleRun = async () => {
    if (!executable || isRunning) return;
    if (!code.trim()) {
      setError('Code cannot be empty.');
      return;
    }

    setIsRunning(true);
    setError(null);
    setExecResult(null);
    setSqlResult(null);

    try {
      if (language === 'sql') {
        const res = await fetch('/api/sql/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: code }),
        });
        const data = (await res.json()) as {
          error?: string;
          results?: SqlExecutionResult[];
        };
        if (!res.ok) {
          throw new Error(data.error || 'SQL execution failed.');
        }
        const first = data.results?.[0] ?? null;
        setSqlResult(first);
      } else if (language !== 'html') {
        const res = await executeCodeRequest({
          language: language as LanguageId,
          sourceCode: code,
          stdin,
        });
        setExecResult(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(initialCode);
    setStdin(initialStdin);
    setExecResult(null);
    setSqlResult(null);
    setError(null);
  };

  const lineCount = Math.max(5, Math.min(14, code.split('\n').length + 1));
  const editorHeight = `${lineCount * 22}px`;

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200">{title}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono uppercase text-slate-300">
            {language}
          </span>
          {!executable && (
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              Static Example
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {executable && language !== 'html' && (
            <button
              type="button"
              onClick={() => void handleRun()}
              disabled={isRunning}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {isRunning ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span>{isRunning ? 'Running...' : 'Run'}</span>
            </button>
          )}

          {executable && language !== 'sql' && language !== 'html' && (
            <button
              type="button"
              onClick={() => setShowStdin((s) => !s)}
              className="inline-flex items-center rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              Input
            </button>
          )}

          {executable && (
            <button
              type="button"
              onClick={handleReset}
              aria-label={`Reset ${title}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}

          {language === 'sql' ? (
            <Link
              href="/sql"
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              <span>SQL IDE</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          ) : language === 'html' ? (
            <Link
              href="/playground/web"
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              <span>Web Playground</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          ) : (
            <Link
              href={`/compiler/${language}`}
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
            >
              <span>Compiler</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      {executable ? (
        <div style={{ height: editorHeight }} className="w-full bg-slate-950">
          <Editor
            height="100%"
            language={monacoLanguage}
            value={code}
            theme="vs-dark"
            onChange={(val) => setCode(val ?? '')}
            options={{
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              lineNumbers: 'on',
              automaticLayout: true,
              padding: { top: 10, bottom: 10 },
              fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            }}
            loading={
              <textarea
                aria-label={`${title} source code`}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={lineCount}
                spellCheck={false}
                className="h-full w-full resize-none bg-slate-950 p-3 font-mono text-xs leading-6 text-slate-100 outline-none"
              />
            }
          />
        </div>
      ) : (
        <pre className="overflow-x-auto bg-slate-950 p-3.5 font-mono text-xs leading-6 text-slate-100 sm:text-sm">
          <code>{code}</code>
        </pre>
      )}

      {showStdin && executable && (
        <div className="border-t border-slate-800 bg-slate-900/70 px-3 py-2">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Program Input (stdin)
          </label>
          <textarea
            aria-label={`${title} stdin`}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={2}
            placeholder="Optional standard input..."
            className="w-full rounded border border-slate-700 bg-slate-950 p-2 font-mono text-xs text-slate-100 outline-none focus:border-indigo-500"
          />
        </div>
      )}

      {error && (
        <div className="border-t border-rose-500/30 bg-rose-950/40 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {execResult && (
        <div className="border-t border-slate-800 bg-slate-900/80 p-3 font-mono text-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span
              className={
                execResult.status === 'COMPLETED'
                  ? 'text-emerald-400 font-semibold'
                  : 'text-rose-400 font-semibold'
              }
            >
              Output ({execResult.statusDescription})
            </span>
            {execResult.executionTimeMs !== null && (
              <span>{execResult.executionTimeMs} ms</span>
            )}
          </div>
          {execResult.stdout && (
            <pre className="whitespace-pre-wrap text-slate-100">{execResult.stdout}</pre>
          )}
          {execResult.compileOutput && (
            <pre className="whitespace-pre-wrap text-rose-300">
              {execResult.compileOutput}
            </pre>
          )}
          {execResult.stderr && (
            <pre className="whitespace-pre-wrap text-amber-300">
              {execResult.stderr}
            </pre>
          )}
        </div>
      )}

      {sqlResult && (
        <div className="border-t border-slate-800 bg-slate-900/80 p-3 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span className="text-emerald-400 font-semibold">
              Query Completed ({sqlResult.rowCount} rows)
            </span>
            <span>{sqlResult.executionTimeMs} ms</span>
          </div>
          {sqlResult.columns.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-300">
                    {sqlResult.columns.map((col) => (
                      <th key={col} className="px-2 py-1 font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sqlResult.rows.slice(0, 10).map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-800/70 text-slate-200">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2 py-1">
                          {cell === null ? 'NULL' : String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {!execResult && !sqlResult && (
        <div className="border-t border-slate-800 bg-slate-900/50 p-3 font-mono text-xs">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Expected Output
          </div>
          <pre className="whitespace-pre-wrap text-slate-300">{expectedOutput}</pre>
        </div>
      )}
    </div>
  );
}
