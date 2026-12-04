import { NextRequest, NextResponse } from 'next/server';
import { ProProgressMutationSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import {
  getAllCourseProgressForOwner,
  getCourseProgressForOwner,
  mutateCourseProgress,
} from '@/lib/pro/progressStore';
import { rewardLearningActivity } from '@/lib/gamification/service';
import { XP_REWARDS } from '@/lib/gamification/xpAndLevels';

export async function GET(req: NextRequest) {
  const { token, isNew } = resolveOwnerToken(req);
  const courseId = req.nextUrl.searchParams.get('courseId')?.trim();

  if (courseId) {
    const progress = getCourseProgressForOwner(token, courseId);
    const res = NextResponse.json({ progress }, { status: 200 });
    return attachOwnerCookie(res, token, isNew);
  }

  const progressList = getAllCourseProgressForOwner(token);
  const res = NextResponse.json({ progressList }, { status: 200 });
  return attachOwnerCookie(res, token, isNew);
}

async function handleProgressMutation(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const rate = checkRateLimit(`pro-progress:${clientIp}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many progress updates. Please wait a moment.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = ProProgressMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const { token, isNew } = resolveOwnerToken(req);

  try {
    const progress = mutateCourseProgress({
      ownerToken: token,
      ...parsed.data,
    });
    let reward = null;
    if (parsed.data.action === 'complete' && parsed.data.lessonId) {
      reward = rewardLearningActivity({
        ownerToken: token,
        activityType: 'TUTORIAL_LESSON',
        activityId: parsed.data.lessonId,
        xpAmount: XP_REWARDS.TUTORIAL_LESSON,
        idempotencyKey: `lesson:${parsed.data.courseId}:${parsed.data.lessonId}`,
        description: `Completed lesson ${parsed.data.lessonSlug ?? parsed.data.lessonId}`,
      });
      if (progress.completedAt) {
        rewardLearningActivity({
          ownerToken: token,
          activityType: 'COURSE_COMPLETE',
          activityId: parsed.data.courseId,
          xpAmount: XP_REWARDS.COURSE_COMPLETE,
          idempotencyKey: `course:${parsed.data.courseId}`,
          description: `Completed course ${parsed.data.courseId}`,
        });
      }
    }
    const res = NextResponse.json({ progress, reward }, { status: 200 });
    return attachOwnerCookie(res, token, isNew);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to update course progress';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(req: NextRequest) {
  return handleProgressMutation(req);
}

export async function PATCH(req: NextRequest) {
  return handleProgressMutation(req);
}
