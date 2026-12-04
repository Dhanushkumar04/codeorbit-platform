import { NextRequest, NextResponse } from 'next/server';
import { PracticeSubmitSchema } from '@codeorbit/shared';
import { checkRateLimit } from '@/lib/execution/rateLimit';
import {
  attachOwnerCookie,
  resolveOwnerToken,
} from '@/lib/playground/ownerCookie';
import { evaluateSubmission } from '@/lib/practice/judge';
import {
  evaluateProblemAccess,
  getRawProblemBySlug,
} from '@/lib/practice/problems';
import { recordSubmission } from '@/lib/practice/practiceStore';
import { rewardLearningActivity } from '@/lib/gamification/service';
import { XP_REWARDS } from '@/lib/gamification/xpAndLevels';
import { evaluateAndUnlockAchievements } from '@/lib/gamification/achievements';

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const { token, isNew } = resolveOwnerToken(req);

  const ipRate = checkRateLimit(`practice-submit-ip:${clientIp}`);
  const ownerRate = checkRateLimit(`practice-submit-owner:${token}`);
  if (!ipRate.allowed || !ownerRate.allowed) {
    return NextResponse.json(
      { error: 'Submission rate limit exceeded. Please wait a moment.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = PracticeSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const problem = getRawProblemBySlug(parsed.data.problemSlug);
  if (!problem) {
    return NextResponse.json({ error: 'Problem not found.' }, { status: 404 });
  }

  const entitlement = evaluateProblemAccess(problem);
  if (!entitlement.allowed) {
    return NextResponse.json(
      { error: entitlement.reason, entitlement },
      { status: 403 }
    );
  }

  if (!problem.supportedLanguages.includes(parsed.data.language)) {
    return NextResponse.json(
      {
        error: `Language "${parsed.data.language}" is not supported for this problem.`,
      },
      { status: 400 }
    );
  }

  try {
    const judged = await evaluateSubmission({
      problem,
      language: parsed.data.language,
      sourceCode: parsed.data.sourceCode,
      signal: req.signal,
    });

    const submission = recordSubmission({
      ownerToken: token,
      problemId: problem.id,
      problemSlug: problem.slug,
      problemTitle: problem.title,
      language: parsed.data.language,
      sourceCode: parsed.data.sourceCode,
      verdict: judged.verdict,
      passedTestCount: judged.passedTestCount,
      totalTestCount: judged.totalTestCount,
      executionTimeMs: judged.executionTimeMs,
      memoryKb: judged.memoryKb,
      testResults: judged.testResults,
    });

    let reward = null;
    if (judged.verdict === 'ACCEPTED') {
      reward = rewardLearningActivity({
        ownerToken: token,
        activityType: 'CODING_CHALLENGE',
        activityId: problem.id,
        xpAmount: XP_REWARDS.CODING_CHALLENGE,
        idempotencyKey: `challenge:${problem.id}`,
        description: `Solved coding challenge: ${problem.title}`,
      });
    } else {
      evaluateAndUnlockAchievements(token);
    }

    const res = NextResponse.json({ submission, reward }, { status: 200 });
    return attachOwnerCookie(res, token, isNew);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Judging service unavailable';
    return NextResponse.json(
      { error: 'Failed to evaluate submission.', details: msg },
      { status: 502 }
    );
  }
}
