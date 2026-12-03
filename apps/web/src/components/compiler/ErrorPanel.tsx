'use client';

import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function ErrorPanel() {
  const { result, requestError } = useCompilerStore();

  if (requestError) {
    return (
      <div className="p-4">
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 font-mono text-sm text-rose-200">
          {requestError}
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-4 text-sm text-slate-500">
        No errors reported.
      </div>
    );
  }

  const hasCompileError = result.compileOutput.length > 0;
  const hasRuntimeError = result.stderr.length > 0;

  if (!hasCompileError && !hasRuntimeError && result.status === 'COMPLETED') {
    return (
      <div className="p-4 text-sm text-emerald-400">
        No compilation or runtime errors.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 font-mono text-sm">
      {hasCompileError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/40 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-rose-400">
            Compilation Diagnostics
          </div>
          <pre className="whitespace-pre-wrap break-words text-rose-200">
            {result.compileOutput}
          </pre>
        </div>
      )}
      {hasRuntimeError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/40 p-3">
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
            Runtime Error (stderr)
          </div>
          <pre className="whitespace-pre-wrap break-words text-amber-200">
            {result.stderr}
          </pre>
        </div>
      )}
      {!hasCompileError && !hasRuntimeError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-amber-200">
          {result.statusDescription}
        </div>
      )}
    </div>
  );
}
