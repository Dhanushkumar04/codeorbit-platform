import { NextRequest, NextResponse } from 'next/server';
import { UpdateProfileSchema } from '@codeorbit/shared';
import {
  getAuthenticatedUserFromRequest,
  updateUserProfile,
} from '@/lib/auth/authService';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';

export async function GET(req: NextRequest) {
  const user = getAuthenticatedUserFromRequest(req);
  return NextResponse.json({ user });
}

export async function PATCH(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid profile update.' }, { status: 400 });
    }
    const updated = updateUserProfile(user.id, parsed.data.name);
    return NextResponse.json({ user: updated });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
