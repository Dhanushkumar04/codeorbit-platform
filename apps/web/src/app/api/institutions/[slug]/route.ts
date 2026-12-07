import { NextRequest, NextResponse } from 'next/server';
import { UpdateOrganizationSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  getOrganizationDashboard,
  updateOrganization,
} from '@/lib/institutions/organizationService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const dashboard = getOrganizationDashboard(user.id, slug);
    return NextResponse.json(dashboard);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateOrganizationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid organization update.' }, { status: 400 });
    }
    const organization = updateOrganization(user.id, slug, parsed.data);
    return NextResponse.json({ organization });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
