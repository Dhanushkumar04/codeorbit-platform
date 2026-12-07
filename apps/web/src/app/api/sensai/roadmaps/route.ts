import { NextRequest, NextResponse } from 'next/server';
import { SensaiRoadmapCreateSchema } from '@codeorbit/shared';
import { applyOwnerTokenCookie, getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { createRoadmap, listRoadmaps } from '@/lib/sensai/sensaiService';

export async function GET(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const roadmaps = listRoadmaps(ownerToken);
  const response = NextResponse.json({ roadmaps });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}

export async function POST(request: NextRequest) {
  const { ownerToken, isNew } = getOrCreateOwnerToken(request);
  const body = await request.json().catch(() => ({}));
  const parsed = SensaiRoadmapCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid roadmap goal.' }, { status: 400 });
  }

  const roadmap = createRoadmap(ownerToken, parsed.data.goal);
  const response = NextResponse.json({ roadmap }, { status: 201 });
  if (isNew) applyOwnerTokenCookie(response, ownerToken);
  return response;
}
