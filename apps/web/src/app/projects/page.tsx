import type { Metadata } from 'next';
import { queryGuidedProjects } from '@/lib/projects/projectService';
import { ProjectsCatalogClient } from '@/components/projects/ProjectsCatalogClient';

export const metadata: Metadata = {
  title: 'Guided Programming Projects — CodeOrbit',
  description:
    'Build real-world applications step by step with milestones, Playground workspaces, and verifiable certificates.',
};

export default function ProjectsPage() {
  const initialProjects = queryGuidedProjects();
  return <ProjectsCatalogClient initialProjects={initialProjects} />;
}
