import { NextRequest, NextResponse } from 'next/server';
import { resolveOwnerToken } from '@/lib/playground/ownerCookie';
import { submitAttemptForOwner } from '@/lib/assessments/assessmentStore';
import { rewardLearningActivity } from '@/lib/gamification/service';
import { XP_REWARDS } from '@/lib/gamification/xpAndLevels';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await context.params;
  if (!attemptId || !/^[a-zA-Z0-9_-]{4,64}$/.test(attemptId)) {
    return NextResponse.json({ error: 'Invalid attemptId' }, { status: 400 });
  }

  const { token } = resolveOwnerToken(req);
  const submitted = await submitAttemptForOwner(token, attemptId);
  if (!submitted.ok) {
    return NextResponse.json({ error: submitted.error }, { status: submitted.status });
  }

  let reward = null;
  if (submitted.result.passed) {
    reward = rewardLearningActivity({
      ownerToken: token,
      activityType: 'ASSESSMENT',
      activityId: submitted.result.assessmentSlug,
      xpAmount: XP_REWARDS.ASSESSMENT,
      idempotencyKey: `assessment:${submitted.result.assessmentSlug}`,
      description: `Passed assessment: ${submitted.result.assessmentTitle}`,
    });
  }

  return NextResponse.json({ result: submitted.result, reward }, { status: 200 });
}
