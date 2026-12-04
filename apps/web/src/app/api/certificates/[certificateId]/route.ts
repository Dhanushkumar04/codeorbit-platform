import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { getCertificateForOwner } from '@/lib/certificates/certificateService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ certificateId: string }> }
) {
  const { certificateId } = await context.params;
  if (!certificateId || !/^[a-zA-Z0-9_-]{4,64}$/.test(certificateId)) {
    return NextResponse.json({ error: 'Invalid certificateId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const origin = req.nextUrl.origin || '';
  const certificate = getCertificateForOwner(token, certificateId, origin);
  if (!certificate) {
    return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
  }

  return NextResponse.json({ certificate }, { status: 200 });
}
