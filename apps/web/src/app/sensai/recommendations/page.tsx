import type { Metadata } from 'next';
import { SensaiDashboardClient } from '@/components/sensai/SensaiDashboardClient';

export const metadata: Metadata = {
  title: 'SensAI Recommendations — CodeOrbit',
};

export default function SensaiRecommendationsPage() {
  return <SensaiDashboardClient />;
}
