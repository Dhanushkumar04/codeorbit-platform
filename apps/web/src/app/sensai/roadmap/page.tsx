'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SensaiRoadmap } from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

const GOALS = [
  'Python Developer',
  'Full Stack Developer',
  'Data Analyst',
  'JavaScript Developer',
  'SQL Developer',
];

export default function SensaiRoadmapPage() {
  const [goal, setGoal] = useState(GOALS[0]);
  const [roadmaps, setRoadmaps] = useState<SensaiRoadmap[]>([]);

  async function loadRoadmaps() {
    const res = await fetch('/api/sensai/roadmaps');
    if (res.ok) {
      const d = (await res.json()) as { roadmaps: SensaiRoadmap[] };
      setRoadmaps(d.roadmaps ?? []);
    }
  }

  useEffect(() => {
    loadRoadmaps();
  }, []);

  async function handleGenerate() {
    const res = await fetch('/api/sensai/roadmaps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal }),
    });
    if (res.ok) await loadRoadmaps();
  }

  async function handleToggle(roadmapId: string, itemId: string, completed: boolean) {
    const res = await fetch(`/api/sensai/roadmaps/${encodeURIComponent(roadmapId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId, completed }),
    });
    if (res.ok) await loadRoadmaps();
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold">Adaptive Learning Roadmaps</h1>
          <Link href="/sensai" className="text-xs font-semibold text-indigo-500 hover:underline">
            ← Back to SensAI
          </Link>
        </div>

        <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
          >
            {GOALS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleGenerate}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Generate / New Version
          </button>
        </div>

        <div className="space-y-4">
          {roadmaps.map((rm) => (
            <div
              key={rm.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">
                  {rm.goal} (v{rm.version})
                </h2>
                <span className="text-xs text-slate-500">
                  {rm.completedCount}/{rm.totalCount} completed · ~{rm.totalEstimatedHours}h
                </span>
              </div>
              <div className="space-y-2">
                {rm.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-sm"
                  >
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={(e) => handleToggle(rm.id, item.id, e.target.checked)}
                      />
                      <span className={item.completed ? 'line-through text-slate-400' : ''}>
                        Stage {item.stage}: {item.title}
                      </span>
                    </label>
                    <Link href={item.href} className="text-xs font-semibold text-indigo-500">
                      Open →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
