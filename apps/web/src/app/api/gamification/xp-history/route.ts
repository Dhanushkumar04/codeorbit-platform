import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { listXpTransactionsForOwner } from '@/lib/gamification/xpAndLevels';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const transactions = listXpTransactionsForOwner(token, 50);
  const res = NextResponse.json({ transactions }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
