import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { getSensaiAssessmentHistory } from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const history = getSensaiAssessmentHistory(ownerToken);
  return NextResponse.json({ history });
}
