'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import {
  GuidedProject,
  NewlyAwardedReward,
  ProjectUserProgress,
  SavedProject,
} from '@codeorbit/shared';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';
import { WebPlaygroundWorkspace } from '@/components/playground/WebPlaygroundWorkspace';

export function ProjectWorkspaceClient({ slug }: { slug: string }) {
  const loadSavedProject = useWebPlaygroundStore((s) => s.loadSavedProject);

  const [project, setProject] = useState<GuidedProject | null>(null);
  const [progress, setProgress] = useState<ProjectUserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [milestoneError, setMilestoneError] = useState<string | null>(null);
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch(`/api/guided-projects/${slug}/start`, {
          method: 'POST',
        });
        const data = (await res.json()) as {
          error?: string;
          project?: GuidedProject;
          progress?: ProjectUserProgress;
          workspace?: SavedProject;
        };
        if (!res.ok || !data.project || !data.workspace) {
          throw new Error(data.error || 'Could not load project workspace.');
        }
        if (!active) return;
        setProject(data.project);
        setProgress(data.progress ?? null);
        loadSavedProject(data.workspace);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to open workspace.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, [loadSavedProject, slug]);

  const handleCompleteMilestone = async (milestoneId: string) => {
    if (completingId) return;
    setCompletingId(milestoneId);
    setMilestoneError(null);
    setRewardBanner(null);

    try {
      const res = await fetch(
        `/api/guided-projects/${slug}/milestones/${milestoneId}/complete`,
        { method: 'POST' }
      );
      const data = (await res.json()) as {
        error?: string;
        progress?: ProjectUserProgress;
        reward?: NewlyAwardedReward;
      };
      if (!res.ok || !data.progress) {
        throw new Error(data.error || 'Milestone verification failed.');
      }
      setProgress(data.progress);
      if (data.reward && data.reward.xpAwarded > 0) {
        setRewardBanner(
          `+${data.reward.xpAwarded} XP earned! (Level ${data.reward.newLevel})`
        );
      }
    } catch (err) {
      setMilestoneError(
        err instanceof Error ? err.message : 'Could not complete milestone.'
      );
    } finally {
      setCompletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-200">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-950 text-slate-200 p-6">
        <p className="text-rose-400 font-semibold">
          {error || 'Workspace unavailable.'}
        </p>
        <Link
          href={`/projects/${slug}`}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Project Details
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      {/* Contextual Project Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2 text-xs">
        <div className="flex items-center gap-2.5">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 hover:bg-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Instructions</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 hover:bg-slate-700"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" />
            )}
            <span>Milestones ({progress?.progressPercentage ?? 0}%)</span>
          </button>
          <span className="font-bold text-slate-200 hidden sm:inline">
            {project.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {rewardBanner && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-1 font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{rewardBanner}</span>
            </span>
          )}
          <Link
            href={`/projects/${project.slug}/submission`}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-500"
          >
            <span>Submit Project</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {sidebarOpen && (
          <aside className="w-full lg:w-80 shrink-0 overflow-y-auto border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/70 p-4 space-y-4">
            <div>
              <h2 className="text-sm font-bold text-white">
                Guided Milestones
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Save your workspace changes in the editor before verifying
                auto-checked milestones.
              </p>
            </div>

            {milestoneError && (
              <div className="rounded border border-rose-500/40 bg-rose-950/50 p-2.5 text-xs text-rose-200">
                {milestoneError}
              </div>
            )}

            <div className="space-y-3">
              {project.milestones.map((m) => {
                const done =
                  progress?.completedMilestoneIds.includes(m.id) ?? false;
                return (
                  <div
                    key={m.id}
                    className={`rounded-lg border p-3 text-xs space-y-2 ${
                      done
                        ? 'border-emerald-500/40 bg-emerald-950/20'
                        : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-100">
                        {m.order}. {m.title}
                      </span>
                      {done && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-slate-400">{m.instructions}</p>
                    {!done && (
                      <button
                        type="button"
                        onClick={() => void handleCompleteMilestone(m.id)}
                        disabled={completingId === m.id}
                        className="inline-flex w-full items-center justify-center gap-1 rounded bg-indigo-600 px-2.5 py-1.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                      >
                        {completingId === m.id && (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        )}
                        <span>
                          {m.verificationType === 'WORKSPACE_CHECK'
                            ? 'Verify & Complete'
                            : 'Confirm Milestone Complete'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Reuse Phase 5 Multi-file Playground Workspace */}
        <div className="flex-1 min-w-0 min-h-0 overflow-hidden">
          <WebPlaygroundWorkspace />
        </div>
      </div>
    </div>
  );
}
