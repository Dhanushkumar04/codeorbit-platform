import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ORG_STATUSES } from '@codeorbit/shared';
import {
  listPlatformOrganizations,
  requireSuperAdmin,
  updatePlatformOrganizationStatus,
} from '@/lib/admin/adminService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';
import { verifySameOriginRequest } from '@/lib/security/csrf';

const UpdateOrgStatusSchema = z.object({
  organizationId: z.string().min(1),
  status: z.enum(ORG_STATUSES),
});

export async function GET(req: NextRequest) {
  try {
    requireSuperAdmin(req);
    const organizations = listPlatformOrganizations();
    return NextResponse.json({ organizations });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOriginRequest(req);
    const admin = requireSuperAdmin(req);
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateOrgStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid organization status update.' }, { status: 400 });
    }
    updatePlatformOrganizationStatus(admin.id, parsed.data.organizationId, parsed.data.status);
    return NextResponse.json({ updated: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
