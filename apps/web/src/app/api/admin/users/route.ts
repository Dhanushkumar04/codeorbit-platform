import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ACCOUNT_STATUSES } from '@codeorbit/shared';
import {
  listPlatformUsers,
  requireSuperAdmin,
  updatePlatformUserStatus,
} from '@/lib/admin/adminService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';
import { verifySameOriginRequest } from '@/lib/security/csrf';

const UpdateUserStatusSchema = z.object({
  userId: z.string().min(1),
  status: z.enum(ACCOUNT_STATUSES),
});

export async function GET(req: NextRequest) {
  try {
    requireSuperAdmin(req);
    const users = listPlatformUsers();
    return NextResponse.json({ users });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    verifySameOriginRequest(req);
    const admin = requireSuperAdmin(req);
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateUserStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid user status update.' }, { status: 400 });
    }
    updatePlatformUserStatus(admin.id, parsed.data.userId, parsed.data.status);
    return NextResponse.json({ updated: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
