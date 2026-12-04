import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { getEligibilityForOwner } from '@/lib/certificates/certificateService';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const eligibility = getEligibilityForOwner(token);
  const res = NextResponse.json({ eligibility }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
