import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCourseDetailBySlug } from '@/lib/pro/content';
import { CourseDetailClient } from '@/components/pro/CourseDetailClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = getCourseDetailBySlug(slug);
  if (!detail) {
    return { title: 'Course Not Found — CodeOrbit PRO' };
  }
  return {
    title: `${detail.course.title} — CodeOrbit PRO`,
    description: detail.course.description,
  };
}

export default async function ProCourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = getCourseDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  return (
    <CourseDetailClient
      course={detail.course}
      modules={detail.modules}
      lessons={detail.lessons}
      entitlement={detail.entitlement}
    />
  );
}
