import type { Metadata } from 'next';
import { CertificateDetailClient } from '@/components/certificates/CertificateDetailClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Certificate Detail — CodeOrbit',
};

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ certificateId: string }>;
}) {
  const { certificateId } = await params;
  return <CertificateDetailClient certificateId={certificateId} />;
}
