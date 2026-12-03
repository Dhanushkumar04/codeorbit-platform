'use client';

import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function OutputPanel() {
  const { isRunning, result } = useCompilerStore();

  if (isRunning) {
    return (
      <div className="p-4 font-mono text-sm text-slate-400">
        Executing program in isolated runtime...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-4 font-mono text-sm text-slate-500">
        Click <span className="text-emerald-400 font-semibold">Run</span> (or press Ctrl+Enter) to execute your code.
      </div>
    );
  }

  const hasStdout = result.stdout.length > 0;
  const hasStderr = result.stderr.length > 0;
  const hasCompile = result.compileOutput.length > 0;

  if (!hasStdout && !hasStderr && !hasCompile) {
    return (
      <div className="p-4 font-mono text-sm text-slate-400">
        Program finished with no output (exit code: {result.exitCode ?? 0}).
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 font-mono text-sm">
      {hasStdout && (
        <pre className="whitespace-pre-wrap break-words text-slate-100">
          {result.stdout}
        </pre>
      )}
      {hasCompile && (
        <div className="rounded-md border border-rose-500/30 bg-rose-950/30 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-rose-400">
            Compiler Output
          </div>
          <pre className="whitespace-pre-wrap break-words text-rose-200">
            {result.compileOutput}
          </pre>
        </div>
      )}
      {hasStderr && (
        <div className="rounded-md border border-amber-500/30 bg-amber-950/30 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            Standard Error (stderr)
          </div>
          <pre className="whitespace-pre-wrap break-words text-amber-200">
            {result.stderr}
          </pre>
        </div>
      )}
    </div>
  );
}
