import { NextRequest, NextResponse } from 'next/server';
import { TutorChatSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { toAiErrorResponse } from '@/lib/ai/guard';
import { sendTutorChat } from '@/lib/ai/tutorService';

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = TutorChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid chat request.', code: 'AI_REQUEST_INVALID', issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await sendTutorChat(ownerToken, parsed.data);
    const response = NextResponse.json(result);
    if (isNew) applyOwnerTokenCookie(response, ownerToken);
    return response;
  } catch (err) {
    return toAiErrorResponse(err);
  }
}
