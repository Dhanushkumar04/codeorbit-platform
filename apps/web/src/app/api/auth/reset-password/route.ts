import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordSchema } from '@codeorbit/shared';
import { resetPasswordWithToken } from '@/lib/auth/authService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = ResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid reset payload.' }, { status: 400 });
  }
  try {
    resetPasswordWithToken(parsed.data.token, parsed.data.newPassword);
    return NextResponse.json({ reset: true });
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
