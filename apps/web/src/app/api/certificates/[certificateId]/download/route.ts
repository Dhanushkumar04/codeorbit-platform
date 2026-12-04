import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { getCertificateForOwner } from '@/lib/certificates/certificateService';
import { generateCertificatePdf } from '@/lib/certificates/pdfGenerator';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ certificateId: string }> }
) {
  const { certificateId } = await context.params;
  if (!certificateId || !/^[a-zA-Z0-9_-]{4,64}$/.test(certificateId)) {
    return NextResponse.json({ error: 'Invalid certificateId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const origin = req.nextUrl.origin || 'https://codeorbit.local';
  const certificate = getCertificateForOwner(token, certificateId, origin);
  if (!certificate) {
    return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
  }

  if (certificate.status === 'REVOKED') {
    return NextResponse.json(
      { error: 'Revoked certificates cannot be downloaded.' },
      { status: 403 }
    );
  }

  const pdfBuffer = generateCertificatePdf(certificate);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="codeorbit-certificate-${certificate.verificationCode}.pdf"`,
      'Cache-Control': 'no-store',
    },
  });
}
