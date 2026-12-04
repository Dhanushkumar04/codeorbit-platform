import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  evaluateAssessmentAccess,
  getAssessmentBySlug,
  getAssessmentCatalog,
} from '@/lib/assessments/content';
import { AssessmentDetailClient } from '@/components/assessments/AssessmentDetailClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const def = getAssessmentBySlug(slug);
  if (!def) return { title: 'Assessment Not Found — CodeOrbit' };
  return {
    title: `${def.title} — CodeOrbit Assessments`,
    description: def.description,
  };
}

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const def = getAssessmentBySlug(slug);
  if (!def) {
    notFound();
  }

  const item = getAssessmentCatalog().find((a) => a.slug === slug)!;
  const entitlement = evaluateAssessmentAccess(def);

  return <AssessmentDetailClient assessment={item} entitlement={entitlement} />;
}
