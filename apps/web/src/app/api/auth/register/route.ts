import { NextRequest, NextResponse } from 'next/server';
import { RegisterSchema } from '@codeorbit/shared';
import { attachSessionCookie, registerUser } from '@/lib/auth/authService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid registration details.', issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const ip = req.headers.get('x-forwarded-for') ?? 'local';
    const { user, rawSessionToken } = registerUser(parsed.data, `register:${ip}`);
    const res = NextResponse.json({ user }, { status: 201 });
    return attachSessionCookie(res, rawSessionToken);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
