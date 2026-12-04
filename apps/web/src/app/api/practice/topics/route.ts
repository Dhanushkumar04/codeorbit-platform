import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getTopicSummaries } from '@/lib/practice/problems';
import { getPracticeProgressForOwner } from '@/lib/practice/practiceStore';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const progress = getPracticeProgressForOwner(token);
  const topics = getTopicSummaries(new Set(progress.solvedProblemIds));

  const res = NextResponse.json({ topics }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
