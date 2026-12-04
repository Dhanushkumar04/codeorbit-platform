import { NextRequest, NextResponse } from 'next/server';
import { getLearningPathBySlug } from '@/lib/pro/content';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid learning path slug' }, { status: 400 });
  }

  const detail = getLearningPathBySlug(slug);
  if (!detail) {
    return NextResponse.json({ error: 'Learning path not found' }, { status: 404 });
  }

  return NextResponse.json(detail, { status: 200 });
}
