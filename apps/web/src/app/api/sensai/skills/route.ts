import { NextRequest, NextResponse } from 'next/server';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { computeDeterministicSkills } from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const skills = computeDeterministicSkills(ownerToken);
  const response = NextResponse.json({ skills });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
