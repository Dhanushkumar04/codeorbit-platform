import { NextRequest, NextResponse } from 'next/server';
import { BookmarkMutationSchema } from '@codeorbit/shared';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  addBookmarkForOwner,
  getBookmarksForOwner,
} from '@/lib/practice/practiceStore';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const bookmarks = getBookmarksForOwner(token);
  const res = NextResponse.json({ bookmarks }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = BookmarkMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  try {
    const bookmarks = addBookmarkForOwner(token, parsed.data.problemId);
    const res = NextResponse.json({ bookmarks }, { status: 200 });
    return attachOwnerCookie(res, token, isNew);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to add bookmark' },
      { status: 404 }
    );
  }
}
