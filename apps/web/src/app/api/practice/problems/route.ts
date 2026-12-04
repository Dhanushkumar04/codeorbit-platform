import { NextRequest, NextResponse } from 'next/server';
import { PracticeProblemsQuerySchema } from '@codeorbit/shared';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { queryProblems } from '@/lib/practice/problems';
import { getPracticeProgressForOwner } from '@/lib/practice/practiceStore';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const parsed = PracticeProblemsQuerySchema.safeParse({
    q: sp.get('q') ?? undefined,
    difficulty: sp.get('difficulty') ?? undefined,
    topic: sp.get('topic') ?? undefined,
    language: sp.get('language') ?? undefined,
    status: sp.get('status') ?? undefined,
    access: sp.get('access') ?? undefined,
    mode: sp.get('mode') ?? undefined,
    sort: sp.get('sort') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query parameters', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const progress = getPracticeProgressForOwner(token);
  const problems = queryProblems(parsed.data, {
    solvedIds: new Set(progress.solvedProblemIds),
    attemptedIds: new Set(progress.attemptedProblemIds),
    bookmarkedIds: new Set(progress.bookmarkedProblemIds),
  });

  const res = NextResponse.json(
    { problems, total: problems.length, progress },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
