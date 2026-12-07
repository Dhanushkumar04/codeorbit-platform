import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { AiProviderError, isAiProviderError } from '@codeorbit/ai';
import { isProDemoModeActive } from '@/lib/pro/entitlements';
import { getPhase13Db } from '@/lib/phase13/db';

export type AiFeatureKey =
  | 'ai_tutor'
  | 'ai_lab'
  | 'sensai_insights'
  | 'sensai_roadmap';

const DAILY_LIMITS: Record<AiFeatureKey, { free: number; pro: number }> = {
  ai_tutor: { free: 20, pro: 200 },
  ai_lab: { free: 15, pro: 150 },
  sensai_insights: { free: 10, pro: 100 },
  sensai_roadmap: { free: 5, pro: 50 },
};

export function checkAiFeatureAccess(
  ownerToken: string,
  feature: AiFeatureKey
): { allowed: true; remaining: number; limit: number; isPro: boolean } {
  const isPro = isProDemoModeActive();
  const limit = isPro ? DAILY_LIMITS[feature].pro : DAILY_LIMITS[feature].free;

  const db = getPhase13Db();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const row = db
    .prepare(
      `SELECT COUNT(*) AS cnt
       FROM ai_usage_events
       WHERE owner_token = ? AND feature = ? AND status = 'SUCCESS' AND created_at >= ?`
    )
    .get(ownerToken, feature, since) as { cnt: number };

  const used = row?.cnt ?? 0;
  if (used >= limit) {
    throw new AiProviderError(
      'AI_RATE_LIMITED',
      `Daily ${feature.replace('_', ' ')} limit (${limit}) reached. ${
        isPro ? 'Please try again tomorrow.' : 'Upgrade to CodeOrbit PRO for higher daily limits.'
      }`,
      { statusCode: 429, retryable: false }
    );
  }

  return {
    allowed: true,
    remaining: Math.max(0, limit - used),
    limit,
    isPro,
  };
}

export function recordAiUsageEvent(params: {
  ownerToken: string;
  feature: AiFeatureKey;
  provider?: string | null;
  model?: string | null;
  inputTokens?: number | null;
  outputTokens?: number | null;
  status: 'SUCCESS' | 'ERROR';
}): void {
  const db = getPhase13Db();
  db.prepare(
    `INSERT INTO ai_usage_events
     (id, owner_token, feature, provider, model, input_tokens, output_tokens, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    `aiu_${crypto.randomBytes(8).toString('hex')}`,
    params.ownerToken,
    params.feature,
    params.provider ?? null,
    params.model ?? null,
    params.inputTokens ?? null,
    params.outputTokens ?? null,
    params.status,
    new Date().toISOString()
  );
}

export function toAiErrorResponse(err: unknown): NextResponse {
  if (isAiProviderError(err)) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.statusCode }
    );
  }
  return NextResponse.json(
    { error: 'An unexpected AI service error occurred.', code: 'AI_PROVIDER_ERROR' },
    { status: 500 }
  );
}
