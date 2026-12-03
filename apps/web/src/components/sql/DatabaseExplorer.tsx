'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Database, Key, Table2 } from 'lucide-react';
import { useSqlStore } from '@/features/sql/store/useSqlStore';

export function DatabaseExplorer() {
  const { databaseName, schema, isLoadingSchema, setSql, runQuery } = useSqlStore();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    employees: true,
    departments: false,
    customers: false,
    products: false,
    orders: false,
  });

  const toggleTable = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleQuickPreview = (tableName: string) => {
    const query = `SELECT * FROM ${tableName} LIMIT 25;\n`;
    setSql(query);
    void runQuery(query);
  };

  return (
    <aside
      aria-label="Database Explorer"
      className="flex h-full flex-col border-b border-slate-800 bg-slate-900/95 text-slate-200 md:border-b-0 md:border-r"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Database Explorer
          </span>
        </div>
      </div>

      <div className="border-b border-slate-800/80 bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
        <span className="font-mono text-slate-200">{databaseName}</span>
        <span className="ml-2 text-slate-500">({schema.length} tables)</span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoadingSchema && schema.length === 0 && (
          <p className="px-2 py-3 text-xs text-slate-500">Loading schema...</p>
        )}

        {schema.map((table) => {
          const isOpen = expanded[table.name] ?? true;
          return (
            <div key={table.name} className="rounded-md border border-slate-800/60 bg-slate-950/40">
              <div className="flex items-center justify-between px-2 py-1.5 hover:bg-slate-800/60 rounded-t-md">
                <button
                  type="button"
                  onClick={() => toggleTable(table.name)}
                  aria-expanded={isOpen}
                  className="flex flex-1 items-center gap-1.5 text-left text-xs font-medium text-slate-100"
                >
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <Table2 className="h-3.5 w-3.5 text-indigo-400" />
                  <span className="font-mono">{table.name}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickPreview(table.name)}
                  title={`Preview ${table.name}`}
                  className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300 hover:bg-indigo-600 hover:text-white"
                >
                  {table.rowCount} rows
                </button>
              </div>

              {isOpen && (
                <ul className="border-t border-slate-800/60 px-2 py-1.5 space-y-1">
                  {table.columns.map((col) => (
                    <li
                      key={col.name}
                      className="flex items-center justify-between gap-2 pl-4 text-[11px]"
                    >
                      <span className="flex items-center gap-1 font-mono text-slate-300 truncate">
                        {col.isPrimaryKey && (
                          <Key
                            aria-label="Primary Key"
                            className="h-3 w-3 shrink-0 text-amber-400"
                          />
                        )}
                        <span>{col.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-slate-500">
                        {col.type}
                        {col.isNullable ? '?' : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
