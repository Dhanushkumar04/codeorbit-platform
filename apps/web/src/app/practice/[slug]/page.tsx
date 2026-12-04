import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  evaluateProblemAccess,
  getAdjacentProblems,
  getRawProblemBySlug,
  sanitizeProblemDetail,
} from '@/lib/practice/problems';
import { ProblemWorkspaceClient } from '@/components/practice/ProblemWorkspaceClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const raw = getRawProblemBySlug(slug);
  if (!raw) {
    return { title: 'Problem Not Found — CodeOrbit Practice' };
  }
  return {
    title: `${raw.number}. ${raw.title} — CodeOrbit Practice`,
    description: `${raw.difficulty} coding challenge covering ${raw.topics.join(', ')}.`,
  };
}

export default async function PracticeProblemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raw = getRawProblemBySlug(slug);
  if (!raw) {
    notFound();
  }

  const entitlement = evaluateProblemAccess(raw);
  const problem = sanitizeProblemDetail(raw);
  const adjacent = getAdjacentProblems(slug);

  return (
    <ProblemWorkspaceClient
      problem={problem}
      entitlement={entitlement}
      adjacent={adjacent}
    />
  );
}
