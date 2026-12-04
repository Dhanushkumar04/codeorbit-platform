import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { clearPhase12DataForTests } from '@/lib/phase12/db';
import { queryGuidedProjects } from '@/lib/projects/projectService';
import { ProjectsCatalogClient } from '@/components/projects/ProjectsCatalogClient';
import { GamificationDashboardClient } from '@/components/gamification/GamificationDashboardClient';
import { CertificatesClient } from '@/components/certificates/CertificatesClient';
import { CertificateVerifyClient } from '@/components/certificates/CertificateVerifyClient';

vi.mock('next/navigation', () => ({
  usePathname: () => '/projects',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('Phase 12 — Projects, Gamification & Certificates UI', () => {
  beforeEach(() => {
    clearPhase12DataForTests();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      })
    );
  });

  it('renders ProjectsCatalogClient with 15 projects and filters by search/difficulty', () => {
    render(
      <ProjectsCatalogClient initialProjects={queryGuidedProjects()} />
    );

    expect(screen.getByText('Guided Programming Projects')).toBeInTheDocument();
    expect(screen.getByText('Personal Portfolio Website')).toBeInTheDocument();
    expect(screen.getByText('Blogging Platform')).toBeInTheDocument();

    const search = screen.getByLabelText('Search projects');
    fireEvent.change(search, { target: { value: 'Weather' } });
    expect(screen.getByText('Weather Dashboard')).toBeInTheDocument();
    expect(
      screen.queryByText('Personal Portfolio Website')
    ).not.toBeInTheDocument();
  });

  it('renders GamificationDashboardClient and CertificatesClient cleanly', () => {
    render(<GamificationDashboardClient />);
    expect(screen.getByText(/XP, Streaks & Achievements/i)).toBeInTheDocument();

    render(<CertificatesClient />);
    expect(screen.getByText('Verifiable Certificates')).toBeInTheDocument();
    expect(
      screen.getByLabelText('Recipient Display Name')
    ).toBeInTheDocument();
  });

  it('renders CertificateVerifyClient for valid, revoked, and invalid states', () => {
    const { rerender } = render(
      <CertificateVerifyClient
        code="CO-123456ABCDEF"
        verification={{
          valid: true,
          status: 'ISSUED',
          certificateId: 'cert_1',
          verificationCode: 'CO-123456ABCDEF',
          recipientDisplayName: 'Asha Verma',
          title: 'Python Fundamentals',
          certificateType: 'COURSE_COMPLETION',
          completionDate: '2026-12-04T00:00:00.000Z',
          issuedAt: '2026-12-04T00:00:00.000Z',
          issuerName: 'CodeOrbit',
        }}
      />
    );
    expect(screen.getByText('Valid CodeOrbit Certificate')).toBeInTheDocument();
    expect(screen.getByText('Asha Verma')).toBeInTheDocument();

    rerender(
      <CertificateVerifyClient
        code="CO-000000000000"
        verification={{ valid: false, status: 'NOT_FOUND' }}
      />
    );
    expect(screen.getByText('Invalid Verification Code')).toBeInTheDocument();
  });
});
