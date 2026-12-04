import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProjectBySlug } from '@/lib/projects/catalog';
import { ProjectSubmissionClient } from '@/components/projects/ProjectSubmissionClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Submit Project — CodeOrbit',
};

export default async function ProjectSubmissionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  return <ProjectSubmissionClient project={project} />;
}
