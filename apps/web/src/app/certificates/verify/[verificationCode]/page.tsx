import type { Metadata } from 'next';
import { verifyCertificateByCode } from '@/lib/certificates/certificateService';
import { CertificateVerifyClient } from '@/components/certificates/CertificateVerifyClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Verify Certificate — CodeOrbit',
  description: 'Public verification of CodeOrbit completion certificates.',
};

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ verificationCode: string }>;
}) {
  const { verificationCode } = await params;
  const verification = verifyCertificateByCode(verificationCode);
  return <CertificateVerifyClient verification={verification} code={verificationCode} />;
}
