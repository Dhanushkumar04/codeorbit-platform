import { NextRequest, NextResponse } from 'next/server';
import { ProCoursesQuerySchema } from '@codeorbit/shared';
import { getCourses } from '@/lib/pro/content';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = ProCoursesQuerySchema.safeParse({
    q: sp.get('q') ?? undefined,
    language: sp.get('language') ?? undefined,
    difficulty: sp.get('difficulty') ?? undefined,
    category: sp.get('category') ?? undefined,
    duration: sp.get('duration') ?? undefined,
    availability: sp.get('availability') ?? undefined,
    sort: sp.get('sort') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid query parameters',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const courses = getCourses(parsed.data);
  return NextResponse.json({ courses, total: courses.length }, { status: 200 });
}
