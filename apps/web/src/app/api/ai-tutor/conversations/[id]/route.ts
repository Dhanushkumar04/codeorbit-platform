import { NextRequest, NextResponse } from 'next/server';
import { UpdateConversationSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import {
  deleteConversation,
  getConversationWithMessages,
  updateConversation,
} from '@/lib/ai/tutorService';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get('limit') ?? 100);
  const offset = Number(searchParams.get('offset') ?? 0);

  const result = getConversationWithMessages(ownerToken, id, { limit, offset });
  if (result.status !== 'OK') {
    return NextResponse.json(
      { error: result.status === 'NOT_FOUND' ? 'Conversation not found.' : 'Access denied.' },
      { status: result.status === 'NOT_FOUND' ? 404 : 403 }
    );
  }

  const response = NextResponse.json({
    conversation: result.conversation,
    messages: result.messages,
  });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const parsed = UpdateConversationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload.' }, { status: 400 });
  }

  const result = updateConversation(ownerToken, id, parsed.data);
  if (result.status !== 'OK') {
    return NextResponse.json(
      { error: result.status === 'NOT_FOUND' ? 'Conversation not found.' : 'Access denied.' },
      { status: result.status === 'NOT_FOUND' ? 404 : 403 }
    );
  }
  return NextResponse.json({ conversation: result.conversation });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const result = deleteConversation(ownerToken, id);
  if (result.status === 'NOT_FOUND') {
    return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
  }
  if (result.status === 'FORBIDDEN') {
    return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  }
  return NextResponse.json({ deleted: true });
}
