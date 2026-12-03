import { NextRequest, NextResponse } from 'next/server';

export const OWNER_TOKEN_COOKIE = 'codeorbit_owner_token';

export function resolveOwnerToken(req: NextRequest): {
  token: string;
  isNew: boolean;
} {
  const headerToken = req.headers.get('x-owner-token')?.trim();
  if (headerToken && /^[a-zA-Z0-9_-]{8,128}$/.test(headerToken)) {
    return { token: headerToken, isNew: false };
  }

  const cookieToken = req.cookies.get(OWNER_TOKEN_COOKIE)?.value;
  if (cookieToken && /^[a-zA-Z0-9_-]{8,128}$/.test(cookieToken)) {
    return { token: cookieToken, isNew: false };
  }

  return { token: crypto.randomUUID(), isNew: true };
}

export function attachOwnerCookie(
  res: NextResponse,
  token: string,
  isNew: boolean
): NextResponse {
  if (isNew) {
    res.cookies.set(OWNER_TOKEN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}
