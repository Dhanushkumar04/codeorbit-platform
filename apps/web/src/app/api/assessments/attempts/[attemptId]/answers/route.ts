import { NextRequest, NextResponse } from 'next/server';
import { SaveAssessmentAnswerSchema } from '@codeorbit/shared';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { saveAttemptAnswer } from '@/lib/assessments/assessmentStore';

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!attemptId || !/^[a-zA-Z0-9_-]{4,64}$/.test(attemptId)) {
    return NextResponse.json({ error: 'Invalid attemptId' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = SaveAssessmentAnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { token } = resolveOwnerToken(req);
  const saved = saveAttemptAnswer(token, attemptId, parsed.data);
  if (!saved.ok) {
    return NextResponse.json({ error: saved.error }, { status: saved.status });
  }

  return NextResponse.json({ answer: saved.answer }, { status: 200 });
}
