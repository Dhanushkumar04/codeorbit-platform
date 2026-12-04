import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAssessmentBySlug } from '@/lib/assessments/content';
import { AssessmentResultClient } from '@/components/assessments/AssessmentResultClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Assessment Results — CodeOrbit',
};

export default async function AssessmentResultPage({
  params,
}: {
  params: Promise<{ slug: string; attemptId: string }>;
}) {
  const { slug, attemptId } = await params;
  const def = getAssessmentBySlug(slug);
  if (!def) {
    notFound();
  }

  return <AssessmentResultClient slug={slug} attemptId={attemptId} />;
}
