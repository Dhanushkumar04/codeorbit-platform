import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  evaluateAssessmentAccess,
  getAssessmentBySlug,
  sanitizeQuestionsForAttempt,
} from '@/lib/assessments/content';
import { createAssessmentAttempt } from '@/lib/assessments/assessmentStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const assessment = getAssessmentBySlug(slug);
  if (!assessment) {
    return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
  }

  const entitlement = evaluateAssessmentAccess(assessment);
  if (!entitlement.allowed) {
    return NextResponse.json(
      { error: entitlement.reason, entitlement },
      { status: 403 }
    );
  }

  if (assessment.status !== 'PUBLISHED') {
    return NextResponse.json(
      { error: 'This assessment is not yet open for attempts.' },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const attempt = createAssessmentAttempt(token, assessment);
  const questions = sanitizeQuestionsForAttempt(assessment);

  const res = NextResponse.json({ attempt, questions }, { status: 201 });
  return attachOwnerCookie(res, token, isNew);
}
