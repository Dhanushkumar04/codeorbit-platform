import { NextRequest, NextResponse } from 'next/server';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  getEligibilityForOwner,
  listCertificatesForOwner,
} from '@/lib/certificates/certificateService';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const origin = req.nextUrl.origin || '';
  const certificates = listCertificatesForOwner(token, origin);
  const eligibility = getEligibilityForOwner(token);

  const res = NextResponse.json({ certificates, eligibility }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}
