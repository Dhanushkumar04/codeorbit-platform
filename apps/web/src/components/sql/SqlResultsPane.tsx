'use client';

import { AlertCircle, CheckCircle2, Clock, Table } from 'lucide-react';
import { useSqlStore } from '@/features/sql/store/useSqlStore';

export function SqlResultsPane() {
  const { results, totalDurationMs, error, isRunning } = useSqlStore();

  return (
    <section
      aria-label="Query Results"
      className="flex h-full flex-col bg-slate-900/60 text-slate-100"
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Table className="h-4 w-4 text-indigo-400" />
          <span>Query Results</span>
        </div>

        {totalDurationMs !== null && !error && (
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{results.length} statement(s)</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              <span>{totalDurationMs} ms</span>
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-3 space-y-4">
        {isRunning && (
          <p className="text-sm font-mono text-slate-400">Executing SQL...</p>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <pre className="whitespace-pre-wrap font-mono text-xs">{error}</pre>
          </div>
        )}

        {!isRunning && !error && results.length === 0 && (
          <p className="text-sm text-slate-500">
            Click <span className="font-semibold text-emerald-400">Run Query</span> or select a table in the Database Explorer to inspect rows.
          </p>
        )}

        {!isRunning &&
          !error &&
          results.map((res) => (
            <div
              key={res.statementIndex}
              className="rounded-lg border border-slate-800 bg-slate-950/70 overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs">
                <code className="font-mono text-slate-300 truncate max-w-[70%]">
                  {res.sql}
                </code>
                <span className="text-slate-400 font-mono">
                  {res.kind === 'QUERY'
                    ? `${res.rowCount} row(s)${res.truncated ? ' (showing first 500)' : ''} · ${res.durationMs} ms`
                    : `${res.changes} row(s) affected · ${res.durationMs} ms`}
                </span>
              </div>

              {res.kind === 'MUTATION' ? (
                <div className="px-3 py-2 text-xs font-mono text-emerald-300">
                  Statement executed successfully ({res.changes} row(s) affected).
                </div>
              ) : res.rows.length === 0 ? (
                <div className="px-3 py-3 text-xs text-slate-500">
                  Query returned 0 rows.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/50 text-slate-300">
                        {res.columns.map((col) => (
                          <th
                            key={col}
                            className="px-3 py-2 font-mono font-semibold whitespace-nowrap"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {res.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          {res.columns.map((col) => {
                            const val = row[col];
                            return (
                              <td
                                key={col}
                                className="px-3 py-1.5 font-mono whitespace-nowrap text-slate-200"
                              >
                                {val === null || val === undefined ? (
                                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] italic text-slate-400">
                                    NULL
                                  </span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
      </div>
    </section>
  );
}
