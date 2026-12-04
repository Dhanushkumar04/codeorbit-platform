import { NextRequest, NextResponse } from 'next/server';
import {
  evaluateAssessmentAccess,
  getAssessmentBySlug,
  sanitizeQuestionsForAttempt,
} from '@/lib/assessments/content';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: 'Invalid assessment slug' }, { status: 400 });
  }

  const assessment = getAssessmentBySlug(slug);
  if (!assessment) {
    return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
  }

  const entitlement = evaluateAssessmentAccess(assessment);
  const publicMeta = {
    id: assessment.id,
    slug: assessment.slug,
    title: assessment.title,
    description: assessment.description,
    difficulty: assessment.difficulty,
    durationMinutes: assessment.durationMinutes,
    questionCount: assessment.questions.length,
    topics: assessment.topics,
    assessmentType: assessment.assessmentType,
    accessLevel: assessment.accessLevel,
    effectiveAccess: entitlement.accessLevel,
    passPercentage: assessment.passPercentage,
    status: assessment.status,
  };

  if (!entitlement.allowed) {
    return NextResponse.json(
      { error: entitlement.reason, entitlement, assessment: publicMeta },
      { status: 403 }
    );
  }

  return NextResponse.json(
    {
      assessment: publicMeta,
      entitlement,
      questions: sanitizeQuestionsForAttempt(assessment),
    },
    { status: 200 }
  );
}
