'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Calendar,
  Flame,
  Lock,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  AchievementWithStatus,
  GamificationProfile,
} from '@codeorbit/shared';
import { PublicHeader } from '@/components/home/PublicHeader';
import { PublicFooter } from '@/components/home/PublicFooter';

export function GamificationDashboardClient() {
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [achievements, setAchievements] = useState<AchievementWithStatus[]>([]);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    let active = true;
    fetch('/api/gamification/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { profile?: GamificationProfile } | null) => {
        if (active && d?.profile) setProfile(d.profile);
      })
      .catch(() => {});

    fetch('/api/achievements')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { achievements?: AchievementWithStatus[] } | null) => {
        if (active && d?.achievements) setAchievements(d.achievements);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredAchievements = achievements.filter((a) => {
    if (filter === 'unlocked') return a.unlocked;
    if (filter === 'locked') return !a.unlocked;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      <main className="flex-1 min-w-0 mx-auto max-w-7xl w-full px-4 py-10 sm:px-6 space-y-10">
        <section className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              XP, Streaks &amp; Achievements
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              Earn experience points and badges by completing lessons, solving
              coding challenges, passing assessments, and shipping guided
              projects.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/certificates"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              <Award className="h-4 w-4" />
              <span>Certificates</span>
            </Link>
          </div>
        </section>

        {/* Level, XP & Streak Summary */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Current Level</span>
              <Sparkles className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
              Level {profile?.level.level ?? 1}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600"
                style={{
                  width: `${profile?.level.progressPercentage ?? 0}%`,
                }}
              />
            </div>
            <div className="text-[11px] text-slate-500">
              {profile?.level.xpNeededForNextLevel ?? 100} XP to next level
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Total XP</span>
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <div className="text-3xl font-extrabold">
              {profile?.level.totalXp ?? 0} XP
            </div>
            <div className="text-[11px] text-slate-500">
              Server-verified ledger
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Learning Streak</span>
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
            <div className="text-3xl font-extrabold">
              {profile?.streak.currentStreak ?? 0} days
            </div>
            <div className="text-[11px] text-slate-500">
              Longest: {profile?.streak.longestStreak ?? 0} days (
              {profile?.streak.timezone ?? 'UTC'})
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Achievements</span>
              <Trophy className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="text-3xl font-extrabold">
              {profile?.unlockedAchievementCount ?? 0} /{' '}
              {profile?.totalAchievementCount ?? achievements.length}
            </div>
            <div className="text-[11px] text-slate-500">Badges unlocked</div>
          </div>
        </section>

        {/* Active Days Calendar Strip */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Calendar className="h-4 w-4 text-indigo-500" />
            <span>Recent Active Days</span>
          </h2>
          {!profile || profile.streak.activeDays.length === 0 ? (
            <p className="text-xs text-slate-500">
              Complete any lesson, coding challenge, assessment, or project
              milestone today to start your daily streak.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.streak.activeDays.slice(0, 30).map((day) => (
                <span
                  key={day}
                  className="rounded-md bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                >
                  {day}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Achievements Catalog */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              Achievements ({achievements.length})
            </h2>
            <div className="flex gap-1.5">
              {(['all', 'unlocked', 'locked'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                    filter === tab
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((ach) => {
              const pct = Math.min(
                100,
                Math.round((ach.currentProgress / ach.targetCount) * 100)
              );
              return (
                <article
                  key={ach.id}
                  className={`min-w-0 rounded-xl border p-5 space-y-3 ${
                    ach.unlocked
                      ? 'border-emerald-500/40 bg-emerald-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                      {ach.category}
                    </span>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      +{ach.xpReward} XP
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {ach.unlocked ? (
                      <Trophy className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <h3 className="font-bold text-sm">{ach.name}</h3>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {ach.description}
                  </p>

                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>{ach.criteriaDescription}</span>
                      <span>
                        {ach.currentProgress}/{ach.targetCount}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          ach.unlocked ? 'bg-emerald-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* XP Ledger History */}
        <section className="space-y-3">
          <h2 className="text-xl font-bold">Recent XP Transactions</h2>
          {!profile || profile.recentTransactions.length === 0 ? (
            <p className="text-sm text-slate-500">No XP earned yet.</p>
          ) : (
            <>
              {/* Mobile card presentation */}
              <div className="space-y-2.5 sm:hidden">
                {profile.recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium break-words">
                        {tx.description}
                      </span>
                      <span className="shrink-0 text-xs font-bold text-emerald-500">
                        +{tx.xpAmount} XP
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono">
                        {tx.activityType}
                      </span>
                      <span>{new Date(tx.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop/tablet table presentation */}
              <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900 font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-2.5">Activity</th>
                      <th className="px-4 py-2.5">Type</th>
                      <th className="px-4 py-2.5">XP</th>
                      <th className="px-4 py-2.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {profile.recentTransactions.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-4 py-2.5 font-medium">
                          {tx.description}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {tx.activityType}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-emerald-500">
                          +{tx.xpAmount} XP
                        </td>
                        <td className="px-4 py-2.5 text-slate-500">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
