import { NextRequest, NextResponse } from 'next/server';
import { LoginSchema } from '@codeorbit/shared';
import { attachSessionCookie, loginUser } from '@/lib/auth/authService';
import { toAuthErrorResponse } from '@/lib/auth/rbac';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid login credentials.' }, { status: 400 });
  }

  try {
    const ip = req.headers.get('x-forwarded-for') ?? 'local';
    const { user, rawSessionToken } = loginUser(parsed.data, `login:${ip}`);
    const res = NextResponse.json({ user });
    return attachSessionCookie(res, rawSessionToken);
  } catch (err) {
    return toAuthErrorResponse(err);
  }
}
