import { NextRequest, NextResponse } from 'next/server';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { getSensaiInsights } from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const insights = await getSensaiInsights(ownerToken);
  const response = NextResponse.json({ insights });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
