import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import { verifyCertificateByCode } from '@/lib/certificates/certificateService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ verificationCode: string }> }
) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const rate = checkRateLimit(`cert-verify:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many verification requests. Please wait a moment.' },
      { status: 429 }
    );
  }

  const { verificationCode } = await context.params;
  const verification = verifyCertificateByCode(verificationCode);
  return NextResponse.json(
    { verification },
    { status: verification.status === 'NOT_FOUND' ? 404 : 200 }
  );
}
