import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import {
  getAuthorizedLesson,
  getCourseDetailBySlug,
} from '@/lib/pro/content';
import { CourseLearnClient } from '@/components/pro/CourseLearnClient';

export const dynamic = 'force-dynamic';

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
    title: `${detail.course.title} — Learn | CodeOrbit PRO`,
    description: detail.course.description,
  };
}

export default async function ProCourseLearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  const detail = getCourseDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  if (detail.lessons.length === 0) {
    redirect(`/pro/courses/${slug}`);
  }

  const targetLessonSlug = sp.lesson || detail.lessons[0].slug;
  const authorized = getAuthorizedLesson(slug, targetLessonSlug);

  if (!authorized) {
    notFound();
  }

  return (
    <CourseLearnClient
      course={authorized.course}
      modules={authorized.modules}
      lessons={authorized.lessons}
      currentModule={authorized.module}
      lessonSummary={authorized.lessonSummary}
      lesson={authorized.lesson}
      prevLesson={authorized.prevLesson}
      nextLesson={authorized.nextLesson}
      entitlement={authorized.entitlement}
    />
  );
}
