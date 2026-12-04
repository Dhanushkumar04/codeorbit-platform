import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { getSubmissionByIdForOwner } from '@/lib/practice/practiceStore';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!id || !/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
    return NextResponse.json({ error: 'Invalid submission ID' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const submission = getSubmissionByIdForOwner(token, id);
  if (!submission) {
    return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
  }

  return NextResponse.json({ submission }, { status: 200 });
}
