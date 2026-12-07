import { NextRequest, NextResponse } from 'next/server';
import { AiLabSessionCreateSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { createAiLabSession, listAiLabSessions } from '@/lib/ai-lab/aiLabService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const sessions = listAiLabSessions(ownerToken);
  const response = NextResponse.json({ sessions });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = AiLabSessionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid AI Lab session payload.' }, { status: 400 });
  }
  const session = createAiLabSession(ownerToken, parsed.data);
  const response = NextResponse.json({ session }, { status: 201 });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
