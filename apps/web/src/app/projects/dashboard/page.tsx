import type { Metadata } from 'next';
import { queryGuidedProjects } from '@/lib/projects/projectService';
import { ProjectsDashboardClient } from '@/components/projects/ProjectsDashboardClient';

export const metadata: Metadata = {
  title: 'Projects Dashboard — CodeOrbit',
  description: 'Track started, in-progress, and completed guided projects.',
};

export default function ProjectsDashboardPage() {
  const initialProjects = queryGuidedProjects();
  return <ProjectsDashboardClient initialProjects={initialProjects} />;
}
