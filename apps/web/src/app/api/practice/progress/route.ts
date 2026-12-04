import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getTopicSummaries } from '@/lib/practice/problems';
import {
  getPracticeProgressForOwner,
  listSubmissionsForOwner,
} from '@/lib/practice/practiceStore';
import { listAssessmentAttemptsForOwner } from '@/lib/assessments/assessmentStore';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const progress = getPracticeProgressForOwner(token);
  const topics = getTopicSummaries(new Set(progress.solvedProblemIds));
  const recentSubmissions = listSubmissionsForOwner(token, { limit: 10 });
  const assessmentAttempts = listAssessmentAttemptsForOwner(token);

  const res = NextResponse.json(
    { progress, topics, recentSubmissions, assessmentAttempts },
    { status: 200 }
  );
  return attachOwnerCookie(res, token, isNew);
}
