import { NextRequest, NextResponse } from 'next/server';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import {
  computeDeterministicSkills,
  getSensaiLearnerSummary,
  getSensaiRecommendations,
} from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const summary = getSensaiLearnerSummary(ownerToken);
  const skills = computeDeterministicSkills(ownerToken);
  const recommendations = getSensaiRecommendations(ownerToken);

  const response = NextResponse.json({ summary, skills, recommendations });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
