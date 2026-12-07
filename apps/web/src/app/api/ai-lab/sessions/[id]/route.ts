import { NextRequest, NextResponse } from 'next/server';
import { AiLabSessionUpdateSchema } from '@codeorbit/shared';
import { getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import {
  deleteAiLabSession,
  getAiLabSession,
  updateAiLabSession,
} from '@/lib/ai-lab/aiLabService';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const result = getAiLabSession(ownerToken, id);
  if (result.status !== 'OK') {
    return NextResponse.json(
      { error: result.status === 'NOT_FOUND' ? 'Session not found.' : 'Access denied.' },
      { status: result.status === 'NOT_FOUND' ? 404 : 403 }
    );
  }
  return NextResponse.json({ session: result.session });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const parsed = AiLabSessionUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid update.' }, { status: 400 });

  const result = updateAiLabSession(ownerToken, id, parsed.data);
  if (result.status !== 'OK') {
    return NextResponse.json(
      { error: result.status === 'NOT_FOUND' ? 'Session not found.' : 'Access denied.' },
      { status: result.status === 'NOT_FOUND' ? 404 : 403 }
    );
  }
  return NextResponse.json({ session: result.session });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const result = deleteAiLabSession(ownerToken, id);
  if (result.status === 'NOT_FOUND') return NextResponse.json({ error: 'Session not found.' }, { status: 404 });
  if (result.status === 'FORBIDDEN') return NextResponse.json({ error: 'Access denied.' }, { status: 403 });
  return NextResponse.json({ deleted: true });
}
