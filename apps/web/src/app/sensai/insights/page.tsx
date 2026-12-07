import type { Metadata } from 'next';
import { SensaiDashboardClient } from '@/components/sensai/SensaiDashboardClient';

export const metadata: Metadata = {
  title: 'SensAI Insights — CodeOrbit',
};

export default function SensaiInsightsPage() {
  return <SensaiDashboardClient />;
}
