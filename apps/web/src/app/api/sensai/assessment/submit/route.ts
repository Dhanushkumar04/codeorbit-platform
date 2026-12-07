import { NextRequest, NextResponse } from 'next/server';
import { SensaiAssessmentSubmitSchema } from '@codeorbit/shared';
import { getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { submitSensaiAssessment } from '@/lib/sensai/sensaiService';

export async function POST(request: NextRequest) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = SensaiAssessmentSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid assessment submission.' }, { status: 400 });
  }

  try {
    const result = submitSensaiAssessment(
      ownerToken,
      parsed.data.assessmentId,
      parsed.data.answers
    );
    return NextResponse.json({ result });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 404 });
  }
}
