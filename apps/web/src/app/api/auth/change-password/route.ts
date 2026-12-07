import { NextRequest, NextResponse } from 'next/server';
import { ChangePasswordSchema } from '@codeorbit/shared';
import { changeUserPassword, clearSessionCookie } from '@/lib/auth/authService';
import { requireAuthenticatedUser, toAuthErrorResponse } from '@/lib/auth/rbac';

export async function POST(req: NextRequest) {
  try {
    const user = requireAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const parsed = ChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid password change payload.' }, { status: 400 });
    }
    changeUserPassword(user.id, parsed.data.currentPassword, parsed.data.newPassword);
    const res = NextResponse.json({ changed: true });
    return clearSessionCookie(res);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
