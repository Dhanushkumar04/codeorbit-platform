import type { Metadata } from 'next';
import { SensaiDashboardClient } from '@/components/sensai/SensaiDashboardClient';

export const metadata: Metadata = {
  title: 'SensAI Personalized Learning — CodeOrbit',
  description:
    'Analyze your programming skills, take diagnostic assessments, and follow adaptive learning roadmaps.',
};

export default function SensaiPage() {
  return <SensaiDashboardClient />;
}
