import { NextRequest, NextResponse } from 'next/server';
import { SensaiAssessmentStartSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { startSensaiAssessment } from '@/lib/sensai/sensaiService';

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = SensaiAssessmentStartSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid assessment start payload.' }, { status: 400 });
  }

  const started = startSensaiAssessment(ownerToken, parsed.data);
  const response = NextResponse.json(started, { status: 201 });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
