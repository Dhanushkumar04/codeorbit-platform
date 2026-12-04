import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  evaluateProjectAccess,
  getProjectBySlug,
} from '@/lib/projects/catalog';
import { ProjectDetailClient } from '@/components/projects/ProjectDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: 'Project Not Found — CodeOrbit' };
  return {
    title: `${project.title} — CodeOrbit Guided Project`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const entitlement = evaluateProjectAccess(project);
  return <ProjectDetailClient project={project} entitlement={entitlement} />;
}
