import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getAchievementsWithStatusForOwner } from '@/lib/gamification/achievements';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const achievements = getAchievementsWithStatusForOwner(token);
  const res = NextResponse.json({ achievements }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
