import { NextRequest, NextResponse } from 'next/server';
import { ProPathsQuerySchema } from '@codeorbit/shared';
import { getLearningPaths } from '@/lib/pro/content';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = ProPathsQuerySchema.safeParse({
    q: sp.get('q') ?? undefined,
    language: sp.get('language') ?? undefined,
    difficulty: sp.get('difficulty') ?? undefined,
    category: sp.get('category') ?? undefined,
    duration: sp.get('duration') ?? undefined,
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

  const paths = getLearningPaths(parsed.data);
  return NextResponse.json({ paths, total: paths.length }, { status: 200 });
}
