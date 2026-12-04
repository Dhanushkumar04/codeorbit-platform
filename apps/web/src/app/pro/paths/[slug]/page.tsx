import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLearningPathBySlug } from '@/lib/pro/content';
import { PathDetailClient } from '@/components/pro/PathDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getLearningPathBySlug(slug);
  if (!detail) {
    return { title: 'Learning Path Not Found — CodeOrbit PRO' };
  }
  return {
    title: `${detail.path.title} — CodeOrbit PRO Learning Path`,
    description: detail.path.description,
  };
}

export default async function ProPathDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getLearningPathBySlug(slug);
  if (!detail) {
    notFound();
  }

  return (
    <PathDetailClient
      path={detail.path}
      courses={detail.courses}
      entitlement={detail.entitlement}
    />
  );
}
