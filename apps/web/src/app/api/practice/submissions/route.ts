import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { listSubmissionsForOwner } from '@/lib/practice/practiceStore';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const sp = req.nextUrl.searchParams;
  const submissions = listSubmissionsForOwner(token, {
    problemId: sp.get('problemId') ?? undefined,
    language: sp.get('language') ?? undefined,
    verdict: sp.get('verdict') ?? undefined,
    limit: Number(sp.get('limit') ?? 50),
  });

  const res = NextResponse.json({ submissions }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
