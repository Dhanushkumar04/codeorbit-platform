'use client';

import { AlertTriangle, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

export function ExecutionStatus() {
  const { isRunning, result, requestError } = useCompilerStore();

  if (isRunning) {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-400">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span>Running...</span>
      </div>
    );
  }

  if (requestError) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
        <XCircle className="h-3.5 w-3.5" />
        <span>Error</span>
      </div>
    );
  }

  if (!result) {
    return <span className="text-xs text-slate-500">Ready</span>;
  }

  const isSuccess = result.status === 'COMPLETED';
  const isTimeout = result.status === 'TIMEOUT';

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      <span
        className={`inline-flex items-center gap-1 font-semibold ${
          isSuccess
            ? 'text-emerald-400'
            : isTimeout
              ? 'text-amber-400'
              : 'text-rose-400'
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="h-3.5 w-3.5" />
        ) : isTimeout ? (
          <AlertTriangle className="h-3.5 w-3.5" />
        ) : (
          <XCircle className="h-3.5 w-3.5" />
        )}
        <span>Status: {result.statusDescription}</span>
      </span>

      {result.executionTimeMs !== null && (
        <span className="inline-flex items-center gap-1 text-slate-400">
          <Clock className="h-3.5 w-3.5" />
          <span>{result.executionTimeMs} ms</span>
        </span>
      )}

      {result.memoryKb !== null && (
        <span className="text-slate-400">
          {(result.memoryKb / 1024).toFixed(1)} MB
        </span>
      )}
    </div>
  );
}
