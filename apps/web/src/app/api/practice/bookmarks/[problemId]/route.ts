import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { removeBookmarkForOwner } from '@/lib/practice/practiceStore';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ problemId: string }> }
) {
  const { problemId } = await context.params;
  if (!problemId || !/^[a-z0-9-]+$/.test(problemId)) {
    return NextResponse.json({ error: 'Invalid problemId' }, { status: 400 });
  }

  const { token, isNew } = resolveOwnerToken(req);
  const bookmarks = removeBookmarkForOwner(token, problemId);
  const res = NextResponse.json({ bookmarks }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
