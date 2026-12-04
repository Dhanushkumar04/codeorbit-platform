import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import {
  getAssessmentById,
  sanitizeQuestionsForAttempt,
} from '@/lib/assessments/content';
import { getAttemptForOwner } from '@/lib/assessments/assessmentStore';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!attemptId || !/^[a-zA-Z0-9_-]{4,64}$/.test(attemptId)) {
    return NextResponse.json({ error: 'Invalid attemptId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const attempt = await getAttemptForOwner(token, attemptId);
  if (!attempt) {
    return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
  }

  const assessment = getAssessmentById(attempt.assessmentId);
  const questions = assessment ? sanitizeQuestionsForAttempt(assessment) : [];

  return NextResponse.json({ attempt, questions }, { status: 200 });
}
