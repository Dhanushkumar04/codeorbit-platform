import { NextRequest, NextResponse } from 'next/server';
import { ForgotPasswordSchema } from '@codeorbit/shared';
import { requestPasswordReset } from '@/lib/auth/authService';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = ForgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 });
  }
  const result = requestPasswordReset(parsed.data.email);
  return NextResponse.json({
    message:
      'If an active account exists for that email, a password reset workflow has been initiated.',
    ...(result.devResetToken ? { devResetToken: result.devResetToken } : {}),
  });
}
