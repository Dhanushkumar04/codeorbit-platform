import { NextRequest, NextResponse } from 'next/server';
import { AiLabActionSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { toAiErrorResponse } from '@/lib/ai/guard';
import { runAiLabAction } from '@/lib/ai-lab/aiLabService';

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = AiLabActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid AI Lab action request.', code: 'AI_REQUEST_INVALID', issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const result = await runAiLabAction(ownerToken, parsed.data);
    const response = NextResponse.json({ result });
    if (isNew) applyOwnerTokenCookie(response, ownerToken);
    return response;
  } catch (err) {
    return toAiErrorResponse(err);
  }
}
