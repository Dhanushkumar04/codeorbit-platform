import { NextRequest, NextResponse } from 'next/server';
import { UpdateMemberRoleSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  removeOrganizationMember,
  updateOrganizationMemberRole,
} from '@/lib/institutions/organizationService';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string; userId: string }> }
) {
  try {
    const actor = requireAuthenticatedUser(req);
    const { slug, userId } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateMemberRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
    }
    updateOrganizationMemberRole(actor.id, slug, userId, parsed.data.role);
    return NextResponse.json({ updated: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string; userId: string }> }
) {
  try {
    const actor = requireAuthenticatedUser(req);
    const { slug, userId } = await context.params;
    removeOrganizationMember(actor.id, slug, userId);
    return NextResponse.json({ removed: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
