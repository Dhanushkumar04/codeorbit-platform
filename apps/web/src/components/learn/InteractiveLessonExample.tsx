'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ExternalLink,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ExecuteResponse, TutorialLanguageId } from '@codeorbit/shared';
import { executeCodeRequest } from '@/features/compiler/services/executeCode';

interface InteractiveLessonExampleProps {
  title: string;
  language: TutorialLanguageId;
  initialCode: string;
  expectedOutput: string;
  executable: boolean;
  stdin?: string;
  visualizerSupported: boolean;
}

export function InteractiveLessonExample({
  title,
  language,
  initialCode,
  expectedOutput,
  executable,
  stdin = '',
  visualizerSupported,
}: InteractiveLessonExampleProps) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecuteResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!executable || isRunning) return;
    if (!code.trim()) {
      setError('Code cannot be empty.');
      return;
    }

    setIsRunning(true);
    setError(null);
    try {
      const res = await executeCodeRequest({
        language,
        sourceCode: code,
        stdin,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setCode(initialCode);
    setResult(null);
    setError(null);
  };

  const handleVisualize = () => {
    if (!visualizerSupported) return;
    try {
      sessionStorage.setItem(
        'codeorbit_visualizer_handoff',
        JSON.stringify({ language, code })
      );
    } catch {
      // ignore storage errors
    }
    router.push('/visualizer');
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-200">{title}</span>
          {!executable && (
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              Illustrative Only (Browser DOM)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {executable && (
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

          {visualizerSupported && (
            <button
              type="button"
              onClick={handleVisualize}
              className="inline-flex items-center gap-1 rounded-md border border-violet-600/50 bg-violet-950/60 px-2.5 py-1 text-xs font-medium text-violet-200 hover:bg-violet-900/70"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Visualize Execution</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            aria-label={`Reset ${title}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>

          <Link
            href={`/compiler/${language}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            <span>Compiler</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <textarea
        aria-label={`${title} source code`}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        readOnly={!executable}
        rows={Math.max(4, Math.min(14, code.split('\n').length + 1))}
        spellCheck={false}
        className="w-full resize-y bg-slate-950 p-3 font-mono text-xs leading-6 text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
      />

      {stdin && (
        <div className="border-t border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-mono text-slate-400">
          stdin: <span className="text-slate-200">{stdin.trim()}</span>
        </div>
      )}

      {error && (
        <div className="border-t border-rose-500/30 bg-rose-950/40 p-3 font-mono text-xs text-rose-200">
          {error}
        </div>
      )}

      {result && (
        <div className="border-t border-slate-800 bg-slate-900/80 p-3 font-mono text-xs space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span
              className={
                result.status === 'COMPLETED'
                  ? 'text-emerald-400 font-semibold'
                  : 'text-rose-400 font-semibold'
              }
            >
              Output ({result.statusDescription})
            </span>
            {result.executionTimeMs !== null && (
              <span>{result.executionTimeMs} ms</span>
            )}
          </div>
          {result.stdout && (
            <pre className="whitespace-pre-wrap text-slate-100">{result.stdout}</pre>
          )}
          {result.compileOutput && (
            <pre className="whitespace-pre-wrap text-rose-300">
              {result.compileOutput}
            </pre>
          )}
          {result.stderr && (
            <pre className="whitespace-pre-wrap text-amber-300">
              {result.stderr}
            </pre>
          )}
        </div>
      )}

      {!result && (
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
