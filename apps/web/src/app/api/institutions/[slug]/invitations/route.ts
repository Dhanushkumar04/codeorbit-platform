import { NextRequest, NextResponse } from 'next/server';
import { CreateInvitationSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import {
  createInvitation,
  listInvitations,
  revokeInvitation,
} from '@/lib/institutions/organizationService';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const invitations = listInvitations(user.id, slug);
    return NextResponse.json({ invitations });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const body = await req.json().catch(() => ({}));
    const parsed = CreateInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid invitation payload.' }, { status: 400 });
    }
    const result = createInvitation(user.id, slug, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = requireAuthenticatedUser(req);
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const invitationId = searchParams.get('id');
    if (!invitationId) {
      return NextResponse.json({ error: 'Missing invitation id.' }, { status: 400 });
    }
    revokeInvitation(user.id, slug, invitationId);
    return NextResponse.json({ revoked: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
