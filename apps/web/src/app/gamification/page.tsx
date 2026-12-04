import type { Metadata } from 'next';
import { GamificationDashboardClient } from '@/components/gamification/GamificationDashboardClient';

export const metadata: Metadata = {
  title: 'XP, Streaks & Achievements — CodeOrbit',
  description:
    'Track your learning level, daily streak, XP transaction ledger, and unlocked badges.',
};

export default function GamificationPage() {
  return <GamificationDashboardClient />;
}
