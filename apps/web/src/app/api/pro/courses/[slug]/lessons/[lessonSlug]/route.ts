import { NextRequest, NextResponse } from 'next/server';
import { getAuthorizedLesson } from '@/lib/pro/content';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string; lessonSlug: string }> }
) {
  const { slug, lessonSlug } = await context.params;
  if (
    !slug ||
    !/^[a-z0-9-]+$/.test(slug) ||
    !lessonSlug ||
    !/^[a-z0-9-]+$/.test(lessonSlug)
  ) {
    return NextResponse.json(
      { error: 'Invalid course or lesson slug' },
      { status: 400 }
    );
  }

  const data = getAuthorizedLesson(slug, lessonSlug);
  if (!data) {
    return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
  }

  if (!data.entitlement.allowed || !data.lesson) {
    return NextResponse.json(
      {
        error: 'CodeOrbit PRO entitlement required',
        entitlement: data.entitlement,
        course: data.course,
        lessonSummary: data.lessonSummary,
        modules: data.modules,
        previewLessons: data.lessons.filter(
          (l) =>
            l.effectiveAccess === 'FREE' || l.effectiveAccess === 'PRO_PREVIEW'
        ),
      },
      { status: 403 }
    );
  }

  return NextResponse.json(data, { status: 200 });
}
