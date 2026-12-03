'use client';

import Editor from '@monaco-editor/react';
import { Eraser, Play, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { SQL_EXAMPLES } from '@codeorbit/shared';
import { useSqlStore } from '@/features/sql/store/useSqlStore';

const SQL_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'ORDER BY',
  'GROUP BY',
  'HAVING',
  'INNER JOIN',
  'LEFT JOIN',
  'INSERT INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE FROM',
  'CREATE TABLE',
  'DISTINCT',
  'LIMIT',
  'COUNT',
  'SUM',
  'AVG',
  'MIN',
  'MAX',
];

function formatSqlBasic(sql: string): string {
  return sql
    .replace(/\s+/g, ' ')
    .replace(/\b(SELECT|FROM|WHERE|INNER JOIN|LEFT JOIN|GROUP BY|HAVING|ORDER BY|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|CREATE TABLE)\b/gi, '\n$1')
    .replace(/;\s*/g, ';\n\n')
    .trim() + '\n';
}

export function SqlEditorPane() {
  const {
    sql,
    schema,
    theme,
    isRunning,
    setSql,
    runQuery,
    resetDatabase,
    loadExample,
    clearEditor,
  } = useSqlStore();

  const handleExampleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    const found = SQL_EXAMPLES.find((ex) => ex.id === id);
    if (found) {
      loadExample(found.sql);
    }
    e.target.value = '';
  };

  return (
    <div className="flex h-full flex-col border-b border-slate-800 bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-xs font-medium text-slate-200">
            query.sql
          </span>

          <div className="flex items-center gap-1">
            <Sparkles className="hidden h-3.5 w-3.5 text-indigo-400 sm:block" />
            <select
              aria-label="Load SQL example"
              defaultValue=""
              onChange={handleExampleChange}
              className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none hover:border-indigo-500 focus:border-indigo-500"
            >
              <option value="" disabled>
                SQL Examples...
              </option>
              {SQL_EXAMPLES.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => void runQuery()}
            disabled={isRunning}
            title="Run SQL Query (Ctrl+Enter)"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{isRunning ? 'Running...' : 'Run Query'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSql(formatSqlBasic(sql))}
            title="Format SQL"
            aria-label="Format SQL"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Format</span>
          </button>

          <button
            type="button"
            onClick={clearEditor}
            title="Clear Editor"
            aria-label="Clear SQL editor"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>

          <button
            type="button"
            onClick={() => void resetDatabase()}
            disabled={isRunning}
            title="Restore sample database"
            aria-label="Reset Database"
            className="inline-flex items-center gap-1 rounded-md border border-amber-700/60 bg-amber-950/50 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-900/60 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset DB</span>
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-[200px]">
        <Editor
          height="100%"
          language="sql"
          value={sql}
          theme={theme}
          onChange={(val) => setSql(val ?? '')}
          onMount={(editor, monaco) => {
            editor.addCommand(
              monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
              () => {
                void runQuery();
              }
            );

            monaco.languages.registerCompletionItemProvider('sql', {
              provideCompletionItems: (
                model: Parameters<
                  Parameters<typeof monaco.languages.registerCompletionItemProvider>[1]['provideCompletionItems']
                >[0],
                position: Parameters<
                  Parameters<typeof monaco.languages.registerCompletionItemProvider>[1]['provideCompletionItems']
                >[1]
              ) => {
                const word = model.getWordUntilPosition(position);
                const range = {
                  startLineNumber: position.lineNumber,
                  endLineNumber: position.lineNumber,
                  startColumn: word.startColumn,
                  endColumn: word.endColumn,
                };

                const keywordItems = SQL_KEYWORDS.map((kw) => ({
                  label: kw,
                  kind: monaco.languages.CompletionItemKind.Keyword,
                  insertText: kw,
                  range,
                }));

                const tableItems = schema.map((t) => ({
                  label: t.name,
                  kind: monaco.languages.CompletionItemKind.Struct,
                  insertText: t.name,
                  detail: `Table (${t.rowCount} rows)`,
                  range,
                }));

                const columnItems = schema.flatMap((t) =>
                  t.columns.map((c) => ({
                    label: c.name,
                    kind: monaco.languages.CompletionItemKind.Field,
                    insertText: c.name,
                    detail: `${t.name}.${c.name} (${c.type})`,
                    range,
                  }))
                );

                return {
                  suggestions: [...keywordItems, ...tableItems, ...columnItems],
                };
              },
            });
          }}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            automaticLayout: true,
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            wordWrap: 'on',
            padding: { top: 10, bottom: 10 },
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          }}
          loading={
            <div className="flex h-full items-center justify-center bg-slate-950 text-sm text-slate-400">
              Loading SQL Editor...
            </div>
          }
        />
      </div>
    </div>
  );
}
