import { NextRequest, NextResponse } from 'next/server';
import { TutorRegenerateSchema } from '@codeorbit/shared';
import { getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { toAiErrorResponse } from '@/lib/ai/guard';
import { regenerateLastTutorResponse } from '@/lib/ai/tutorService';

export async function POST(request: NextRequest) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = TutorRegenerateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid regenerate request.', code: 'AI_REQUEST_INVALID' }, { status: 400 });
  }

  try {
    const result = await regenerateLastTutorResponse(ownerToken, parsed.data.conversationId);
    return NextResponse.json(result);
  } catch (err) {
    return toAiErrorResponse(err);
  }
}
