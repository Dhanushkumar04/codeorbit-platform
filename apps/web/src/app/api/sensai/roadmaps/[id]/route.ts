import { NextRequest, NextResponse } from 'next/server';
import { SensaiRoadmapUpdateSchema } from '@codeorbit/shared';
import { getOrCreateOwnerToken } from '@/lib/playground/ownerToken';
import { updateRoadmapItem } from '@/lib/sensai/sensaiService';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { ownerToken } = getOrCreateOwnerToken(request);
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const parsed = SensaiRoadmapUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid roadmap update.' }, { status: 400 });
  }

  const roadmap = updateRoadmapItem(ownerToken, id, parsed.data.itemId, parsed.data.completed);
  if (!roadmap) {
    return NextResponse.json({ error: 'Roadmap not found.' }, { status: 404 });
  }
  return NextResponse.json({ roadmap });
}
