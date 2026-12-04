import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  getTopicSummaries,
  queryProblems,
  slugToTopic,
} from '@/lib/practice/problems';
import { getPracticeProgressForOwner } from '@/lib/practice/practiceStore';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const topic = slugToTopic(slug);
  if (!topic) {
    return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
  }

  const { token, isNew } = resolveOwnerToken(req);
  const progress = getPracticeProgressForOwner(token);
  const solvedSet = new Set(progress.solvedProblemIds);
  const summary = getTopicSummaries(solvedSet).find((t) => t.slug === slug);
  const problems = queryProblems(
    { topic },
    {
      solvedIds: solvedSet,
      attemptedIds: new Set(progress.attemptedProblemIds),
      bookmarkedIds: new Set(progress.bookmarkedProblemIds),
    }
  );

  const res = NextResponse.json({ topic: summary, problems }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
