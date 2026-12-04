import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getGamificationProfileForOwner } from '@/lib/gamification/service';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const profile = getGamificationProfileForOwner(token);
  const res = NextResponse.json({ profile }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
