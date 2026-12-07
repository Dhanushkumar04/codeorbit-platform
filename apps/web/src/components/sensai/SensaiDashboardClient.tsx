'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  Compass,
  Lightbulb,
  Map as MapIcon,
  Target,
} from 'lucide-react';
import {
  SensaiInsightReport,
  SensaiLearnerSummary,
  SensaiRecommendation,
  SkillScoreRecord,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function SensaiDashboardClient() {
  const [summary, setSummary] = useState<SensaiLearnerSummary | null>(null);
  const [skills, setSkills] = useState<SkillScoreRecord[]>([]);
  const [recommendations, setRecommendations] = useState<SensaiRecommendation[]>([]);
  const [insights, setInsights] = useState<SensaiInsightReport | null>(null);

  useEffect(() => {
    fetch('/api/sensai/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            summary?: SensaiLearnerSummary;
            skills?: SkillScoreRecord[];
            recommendations?: SensaiRecommendation[];
          } | null
        ) => {
          if (d?.summary) setSummary(d.summary);
          if (d?.skills) setSkills(d.skills);
          if (d?.recommendations) setRecommendations(d.recommendations);
        }
      )
      .catch(() => {});

    fetch('/api/sensai/insights')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { insights?: SensaiInsightReport } | null) => {
        if (d?.insights) setInsights(d.insights);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 min-w-0 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 mb-2">
              <Brain className="h-3.5 w-3.5" />
              <span>SensAI Learning Intelligence</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Personalized Skill Profile &amp; Guidance
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Data-driven skill analysis built from your verified CodeOrbit tutorials, challenges,
              assessments, and guided projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/sensai/assessment"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Target className="h-3.5 w-3.5" />
              <span>Skill Assessment</span>
            </Link>
            <Link
              href="/sensai/roadmap"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs font-semibold hover:border-indigo-500"
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Roadmaps</span>
            </Link>
          </div>
        </section>

        {/* Summary Metrics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Level &amp; XP</p>
            <p className="mt-1 text-2xl font-extrabold">
              Lv {summary?.currentLevel ?? 1} · {summary?.totalXp ?? 0} XP
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Challenges Solved</p>
            <p className="mt-1 text-2xl font-extrabold">
              {summary?.challengesSolved ?? 0}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {summary?.challengesAttempted ?? 0} attempts
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">PRO Lessons</p>
            <p className="mt-1 text-2xl font-extrabold">{summary?.proLessonsCompleted ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5">
            <p className="text-xs font-semibold uppercase text-slate-500">Projects Completed</p>
            <p className="mt-1 text-2xl font-extrabold">
              {summary?.projectsCompleted ?? 0}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {summary?.projectsStarted ?? 0} started
              </span>
            </p>
          </div>
        </section>

        {/* Insights Banner */}
        {insights && (
          <section className="rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-5 space-y-2">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-indigo-500" />
              <span>Learning Insights</span>
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-200">
              {insights.deterministicSummary}
            </p>
            {insights.aiExplanation && (
              <p className="text-sm text-slate-600 dark:text-slate-300 border-t border-indigo-500/20 pt-2">
                {insights.aiExplanation}
              </p>
            )}
            <p className="text-[11px] text-slate-500">{insights.disclaimer}</p>
          </section>
        )}

        {/* Skill Breakdown */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Skill Analysis ({skills.length})</h2>
            <Link
              href="/sensai/insights"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View detailed insights →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((skill) => (
              <div
                key={skill.skillId}
                className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="truncate">{skill.category}</span>
                  <span className="font-semibold">{skill.confidence}</span>
                </div>
                <h3 className="font-bold text-sm">{skill.name}</h3>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {skill.status.replace('_', ' ')}
                  </span>
                  <span>{skill.score}/100</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600"
                    style={{ width: `${skill.score}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">{skill.explanation}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Recommendations */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-500" />
              <span>Recommended Next Activities</span>
            </h2>
            <Link
              href="/sensai/recommendations"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              All recommendations →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((rec) => (
              <Link
                key={rec.id}
                href={rec.href}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2 hover:border-indigo-500 transition-colors"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase text-slate-500">
                  <span>{rec.itemType}</span>
                  <span>{rec.priority}</span>
                </div>
                <h3 className="font-bold text-sm">{rec.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{rec.reason}</p>
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 pt-1">
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
