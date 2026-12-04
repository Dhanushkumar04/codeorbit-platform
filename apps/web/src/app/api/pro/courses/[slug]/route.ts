import { NextRequest, NextResponse } from 'next/server';
import { getCourseDetailBySlug } from '@/lib/pro/content';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid course slug' }, { status: 400 });
  }

  const detail = getCourseDetailBySlug(slug);
  if (!detail) {
    return NextResponse.json({ error: 'Course not found' }, { status: 404 });
  }

  return NextResponse.json(detail, { status: 200 });
}
