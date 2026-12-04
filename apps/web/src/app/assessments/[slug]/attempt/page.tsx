import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAssessmentBySlug } from '@/lib/assessments/content';
import { AssessmentAttemptClient } from '@/components/assessments/AssessmentAttemptClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Assessment Attempt — CodeOrbit',
};

export default async function AssessmentAttemptPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ attemptId?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const def = getAssessmentBySlug(slug);
  if (!def) {
    notFound();
  }

  return <AssessmentAttemptClient slug={slug} attemptId={sp.attemptId} />;
}
