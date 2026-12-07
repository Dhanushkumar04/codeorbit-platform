import { NextRequest, NextResponse } from 'next/server';
import { CreateConversationSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { createConversation, listConversations } from '@/lib/ai/tutorService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') ?? undefined;
  const limit = Number(searchParams.get('limit') ?? 30);
  const offset = Number(searchParams.get('offset') ?? 0);

  const conversations = listConversations(ownerToken, { search, limit, offset });
  const response = NextResponse.json({ conversations });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = CreateConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid conversation payload.', code: 'AI_REQUEST_INVALID' }, { status: 400 });
  }

  const conversation = createConversation(ownerToken, parsed.data);
  const response = NextResponse.json({ conversation }, { status: 201 });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
