import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';

process.env.CODEORBIT_PHASE14_DB_PATH = path.join(
  process.cwd(),
  '.tmp',
  'phase15-hardening-test.db'
);

import { resetPhase14DbForTests } from '@/lib/phase14/db';
import {
  AuthError,
  bootstrapSuperAdmin,
  registerUser,
} from '@/lib/auth/authService';
import { createOrganization } from '@/lib/institutions/organizationService';
import {
  getPlatformOverview,
  requireSuperAdmin,
  updatePlatformOrganizationStatus,
  updatePlatformUserStatus,
} from '@/lib/admin/adminService';
import { verifySameOriginRequest } from '@/lib/security/csrf';
import { redactLogMetadata } from '@/lib/security/logger';
import { getEmailDeliveryStatus, sendPlatformEmail } from '@/lib/security/emailService';
import { getDatabaseDriverStatus } from '@/lib/db/postgresAdapter';

describe('Phase 15 — Production Hardening, CSRF, Super-Admin & Observability', () => {
  beforeEach(() => {
    resetPhase14DbForTests();
  });

  it('enforces same-origin CSRF check on mutating requests', () => {
    const sameOriginReq = new NextRequest('http://localhost:3000/api/admin/users', {
      method: 'PATCH',
      headers: { origin: 'http://localhost:3000' },
    });
    expect(() => verifySameOriginRequest(sameOriginReq)).not.toThrow();

    const crossOriginReq = new NextRequest('http://localhost:3000/api/admin/users', {
      method: 'PATCH',
      headers: { origin: 'https://evil.example.com' },
    });
    expect(() => verifySameOriginRequest(crossOriginReq)).toThrowError(AuthError);
  });

  it('redacts sensitive keys in structured logs', () => {
    const clean = redactLogMetadata({
      userId: 'usr_1',
      password: 'secret',
      nested: { apiKey: 'key_123', token: 'tok_456', ok: true },
    });
    expect(clean.password).toBe('[REDACTED]');
    expect((clean.nested as Record<string, unknown>).apiKey).toBe('[REDACTED]');
    expect((clean.nested as Record<string, unknown>).token).toBe('[REDACTED]');
    expect((clean.nested as Record<string, unknown>).ok).toBe(true);
  });

  it('reports unconfigured email delivery honestly and validates postgres driver config', async () => {
    expect(getEmailDeliveryStatus({}).configured).toBe(false);
    const emailRes = await sendPlatformEmail({
      to: 'a@b.com',
      subject: 'Test',
      text: 'Hello',
    });
    expect(emailRes.sent).toBe(false);
    expect(emailRes.reason).toBe('EMAIL_NOT_CONFIGURED');

    expect(getDatabaseDriverStatus({ DB_DRIVER: 'sqlite' }).configured).toBe(true);
    expect(getDatabaseDriverStatus({ DB_DRIVER: 'postgres' }).configured).toBe(false);
    expect(
      getDatabaseDriverStatus({
        DB_DRIVER: 'postgres',
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/codeorbit',
      }).configured
    ).toBe(true);
  });

  it('enforces SUPER_ADMIN-only access and audits privileged user/organization actions', () => {
    const normalUser = registerUser({
      name: 'Regular User',
      email: 'user@codeorbit.test',
      password: 'Password123!',
    }).user;

    const adminUser = bootstrapSuperAdmin({
      name: 'Platform Admin',
      email: 'admin@codeorbit.test',
      password: 'AdminPassword123!',
    });

    const org = createOrganization(normalUser.id, {
      name: 'Test Org',
      slug: 'test-org-p15',
    });

    // Unauthenticated request rejected
    const anonReq = new NextRequest('http://localhost:3000/api/admin/overview');
    expect(() => requireSuperAdmin(anonReq)).toThrowError(AuthError);

    // Super-admin operations succeed and audit
    updatePlatformUserStatus(adminUser.id, normalUser.id, 'DISABLED');
    updatePlatformOrganizationStatus(adminUser.id, org.id, 'SUSPENDED');

    // Super-admin cannot disable self
    expect(() => updatePlatformUserStatus(adminUser.id, adminUser.id, 'DISABLED')).toThrowError(
      AuthError
    );

    const overview = getPlatformOverview();
    expect(overview.stats.users).toBeGreaterThanOrEqual(2);
    expect(overview.stats.organizations).toBeGreaterThanOrEqual(1);
    expect(overview.recentAudit.some((a) => a.action === 'admin.user_status_updated')).toBe(true);
    expect(
      overview.recentAudit.some((a) => a.action === 'admin.organization_status_updated')
    ).toBe(true);
  });
});
