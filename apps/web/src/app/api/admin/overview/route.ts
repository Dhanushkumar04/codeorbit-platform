import { NextRequest, NextResponse } from 'next/server';
import { getPublicAiStatus } from '@codeorbit/ai';
import { getPlatformOverview, requireSuperAdmin } from '@/lib/admin/adminService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';
import { getDatabaseDriverStatus } from '@/lib/db/postgresAdapter';
import { getEmailDeliveryStatus } from '@/lib/security/emailService';

export async function GET(req: NextRequest) {
  try {
    requireSuperAdmin(req);
    const overview = getPlatformOverview();
    return NextResponse.json({
      ...overview,
      infrastructure: {
        database: getDatabaseDriverStatus(),
        email: getEmailDeliveryStatus(),
        ai: getPublicAiStatus(),
      },
    });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
