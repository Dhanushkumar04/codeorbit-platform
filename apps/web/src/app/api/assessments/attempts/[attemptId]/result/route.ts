import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { getAttemptResultForOwner } from '@/lib/assessments/assessmentStore';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!attemptId || !/^[a-zA-Z0-9_-]{4,64}$/.test(attemptId)) {
    return NextResponse.json({ error: 'Invalid attemptId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const result = getAttemptResultForOwner(token, attemptId);
  if (!result) {
    return NextResponse.json({ error: 'Result not found' }, { status: 404 });
  }

  return NextResponse.json({ result }, { status: 200 });
}
