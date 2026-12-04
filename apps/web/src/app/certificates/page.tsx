import type { Metadata } from 'next';
import { CertificatesClient } from '@/components/certificates/CertificatesClient';

export const metadata: Metadata = {
  title: 'Certificates — CodeOrbit',
  description:
    'Generate, download, and verify CodeOrbit completion certificates.',
};

export default function CertificatesPage() {
  return <CertificatesClient />;
}
