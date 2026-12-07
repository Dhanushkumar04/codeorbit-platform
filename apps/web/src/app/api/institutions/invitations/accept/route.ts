import { NextRequest, NextResponse } from 'next/server';
import { AcceptInvitationSchema } from '@codeorbit/shared';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';
import { acceptInvitation } from '@/lib/institutions/organizationService';

export async function POST(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const parsed = AcceptInvitationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid invitation token.' }, { status: 400 });
    }
    const result = acceptInvitation(user, parsed.data.token);
    return NextResponse.json(result);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
