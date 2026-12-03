'use client';

import { create } from 'zustand';
import {
  SQL_EXAMPLES,
  SqlExecuteResponse,
  SqlStatementResult,
  TableSchema,
} from '@codeorbit/shared';

interface SqlState {
  sql: string;
  schema: TableSchema[];
  databaseName: string;
  dialect: string;
  results: SqlStatementResult[];
  totalDurationMs: number | null;
  error: string | null;
  isRunning: boolean;
  isLoadingSchema: boolean;
  theme: 'vs-dark' | 'light';

  setSql: (sql: string) => void;
  toggleTheme: () => void;
  fetchSchema: () => Promise<void>;
  runQuery: (overrideSql?: string) => Promise<void>;
  resetDatabase: () => Promise<void>;
  loadExample: (sql: string) => void;
  clearEditor: () => void;
}

export const useSqlStore = create<SqlState>((set, get) => ({
  sql: SQL_EXAMPLES[0].sql,
  schema: [],
  databaseName: 'codeorbit_sample.db',
  dialect: 'SQLite 3',
  results: [],
  totalDurationMs: null,
  error: null,
  isRunning: false,
  isLoadingSchema: false,
  theme: 'vs-dark',

  setSql: (sql) => set({ sql }),
  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'vs-dark' ? 'light' : 'vs-dark' })),
  clearEditor: () => set({ sql: '', error: null }),
  loadExample: (sql) => set({ sql, error: null }),

  fetchSchema: async () => {
    set({ isLoadingSchema: true });
    try {
      const res = await fetch('/api/sql/schema');
      const data = await res.json();
      if (res.ok) {
        set({
          schema: data.tables ?? [],
          databaseName: data.databaseName ?? 'codeorbit_sample.db',
          dialect: data.dialect ?? 'SQLite 3',
          isLoadingSchema: false,
        });
      } else {
        set({ isLoadingSchema: false, error: data.error || 'Failed to load schema.' });
      }
    } catch {
      set({ isLoadingSchema: false, error: 'Failed to connect to SQL service.' });
    }
  },

  runQuery: async (overrideSql) => {
    const query = (overrideSql ?? get().sql).trim();
    if (!query) {
      set({ error: 'SQL query cannot be empty.' });
      return;
    }

    set({ isRunning: true, error: null });
    try {
      const res = await fetch('/api/sql/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql: query }),
      });
      const data = await res.json();
      if (!res.ok) {
        set({
          isRunning: false,
          error: data.error || 'SQL execution failed.',
        });
        return;
      }

      const payload = data as SqlExecuteResponse;
      set({
        results: payload.results,
        schema: payload.schema,
        totalDurationMs: payload.totalDurationMs,
        isRunning: false,
        error: null,
      });
    } catch {
      set({
        isRunning: false,
        error: 'Network error while executing SQL query.',
      });
    }
  },

  resetDatabase: async () => {
    set({ isRunning: true, error: null });
    try {
      const res = await fetch('/api/sql/reset', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        set({
          schema: data.tables ?? [],
          results: [],
          totalDurationMs: null,
          isRunning: false,
          error: null,
        });
      } else {
        set({ isRunning: false, error: data.error || 'Failed to reset database.' });
      }
    } catch {
      set({ isRunning: false, error: 'Failed to reset database.' });
    }
  },
}));
