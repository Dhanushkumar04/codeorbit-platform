import { NextRequest, NextResponse } from 'next/server';
import { IssueCertificateSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { issueCertificateForOwner } from '@/lib/certificates/certificateService';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const rate = checkRateLimit(`cert-issue:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please wait before issuing another certificate.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = IssueCertificateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);
  const origin = req.nextUrl.origin || '';
  const result = issueCertificateForOwner({
    ownerToken: token,
    certificateType: parsed.data.certificateType,
    targetId: parsed.data.targetId,
    recipientDisplayName: parsed.data.recipientDisplayName,
    baseUrl: origin,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const res = NextResponse.json(
    { certificate: result.certificate, alreadyExisted: result.alreadyExisted },
    { status: result.alreadyExisted ? 200 : 201 }
  );
  return attachOwnerCookie(res, token, isNew);
}
