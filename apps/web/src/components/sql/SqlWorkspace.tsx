'use client';

import { useEffect } from 'react';
import { useSqlStore } from '@/features/sql/store/useSqlStore';
import { SqlHeader } from './SqlHeader';
import { DatabaseExplorer } from './DatabaseExplorer';
import { SqlEditorPane } from './SqlEditorPane';
import { SqlResultsPane } from './SqlResultsPane';

export function SqlWorkspace() {
  const { fetchSchema } = useSqlStore();

  useEffect(() => {
    void fetchSchema();
  }, [fetchSchema]);

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <SqlHeader />

      <main className="flex flex-1 flex-col overflow-hidden md:flex-row">
        {/* Left: Database Explorer */}
        <div className="h-56 w-full shrink-0 md:h-full md:w-72 lg:w-80 overflow-hidden">
          <DatabaseExplorer />
        </div>

        {/* Center/Right: SQL Editor (top) + Results (bottom) */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-1/2 min-h-[220px] overflow-hidden">
            <SqlEditorPane />
          </div>
          <div className="h-1/2 min-h-[200px] overflow-hidden">
            <SqlResultsPane />
          </div>
        </div>
      </main>
    </div>
  );
}
