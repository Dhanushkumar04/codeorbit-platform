import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { submitAttemptForOwner } from '@/lib/assessments/assessmentStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!attemptId || !/^[a-zA-Z0-9_-]{4,64}$/.test(attemptId)) {
    return NextResponse.json({ error: 'Invalid attemptId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const submitted = await submitAttemptForOwner(token, attemptId);
  if (!submitted.ok) {
    return NextResponse.json({ error: submitted.error }, { status: submitted.status });
  }

  return NextResponse.json({ result: submitted.result }, { status: 200 });
}
