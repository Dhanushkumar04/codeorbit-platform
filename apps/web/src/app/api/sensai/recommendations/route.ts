import { NextRequest, NextResponse } from 'next/server';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { getSensaiRecommendations } from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const recommendations = getSensaiRecommendations(ownerToken);
  const response = NextResponse.json({ recommendations });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
