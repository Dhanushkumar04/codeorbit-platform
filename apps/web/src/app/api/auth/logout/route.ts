import { NextRequest, NextResponse } from 'next/server';
import {
  AUTH_SESSION_COOKIE,
  clearSessionCookie,
  logoutSessionToken,
} from '@/lib/auth/authService';

export async function POST(req: NextRequest) {
  const rawToken = req.cookies.get(AUTH_SESSION_COOKIE)?.value;
  logoutSessionToken(rawToken);
  const res = NextResponse.json({ loggedOut: true });
  return clearSessionCookie(res);
}
