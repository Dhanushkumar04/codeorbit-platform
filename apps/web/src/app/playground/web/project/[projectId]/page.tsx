'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { SavedProject } from '@codeorbit/shared';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';
import { WebPlaygroundWorkspace } from '@/components/playground/WebPlaygroundWorkspace';

export default function SharedProjectPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId;
  const loadSavedProject = useWebPlaygroundStore((s) => s.loadSavedProject);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        const data = await res.json();
        if (!active) return;

        if (!res.ok) {
          setError(data.error || 'Project could not be loaded.');
          setLoading(false);
          return;
        }

        loadSavedProject(data.project as SavedProject);
        setLoading(false);
      } catch {
        if (active) {
          setError('Network error while loading shared project.');
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [projectId, loadSavedProject]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-sm text-slate-300">
        Loading shared project...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-950 p-6 text-center text-slate-100">
        <h1 className="text-xl font-bold">Project Unavailable</h1>
        <p className="text-sm text-slate-400">{error}</p>
        <Link
          href="/playground/web"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Open New Web Playground
        </Link>
      </div>
    );
  }

  return <WebPlaygroundWorkspace />;
}
