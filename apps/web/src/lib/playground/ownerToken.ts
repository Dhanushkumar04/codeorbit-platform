import { NextRequest, NextResponse } from 'next/server';
import { attachOwnerCookie, resolveOwnerToken } from '@/lib/playground/ownerCookie';

export function getOrCreateOwnerToken(req: NextRequest): { ownerToken: string; isNew: boolean } {
  const { token, isNew } = resolveOwnerToken(req);
  return { ownerToken: token, isNew };
}

export function applyOwnerTokenCookie(res: NextResponse, ownerToken: string): void {
  attachOwnerCookie(res, ownerToken, true);
}
