import { z } from 'zod';
import { AiProviderError } from './errors';
import { AiProviderName, AiPublicStatus } from './types';

export interface AiEnvConfig {
  provider: AiProviderName;
  model: string;
  geminiApiKey?: string;
  openaiApiKey?: string;
  baseUrl?: string;
  fallbackProvider?: AiProviderName;
  fallbackModel?: string;
  timeoutMs: number;
  maxOutputTokens: number;
}

const DEFAULT_MODELS: Record<AiProviderName, string> = {
  gemini: 'gemini-3.5-flash-lite',
  openai: 'gpt-4o-mini',
  compatible: 'gpt-4o-mini',
};

function parseProviderName(raw: string | undefined): AiProviderName | undefined {
  if (!raw) return undefined;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'gemini' || normalized === 'openai' || normalized === 'compatible') {
    return normalized;
  }
  return undefined;
}

export function loadAiEnvConfig(env: Record<string, string | undefined> = process.env): AiEnvConfig | null {
  const provider = parseProviderName(env.AI_PROVIDER) ?? 'gemini';
  const model = env.AI_MODEL?.trim() || DEFAULT_MODELS[provider];
  const geminiApiKey = env.GEMINI_API_KEY?.trim() || undefined;
  const openaiApiKey = env.OPENAI_API_KEY?.trim() || undefined;
  const baseUrl = env.AI_BASE_URL?.trim() || undefined;

  const hasPrimaryKey =
    (provider === 'gemini' && Boolean(geminiApiKey)) ||
    (provider === 'openai' && Boolean(openaiApiKey)) ||
    (provider === 'compatible' && Boolean(baseUrl));

  if (!hasPrimaryKey) {
    return null;
  }

  const rawTimeout = Number(env.AI_REQUEST_TIMEOUT_MS ?? 60000);
  const timeoutMs = Number.isFinite(rawTimeout) && rawTimeout >= 5000 && rawTimeout <= 180000 ? rawTimeout : 60000;

  const rawMaxTokens = Number(env.AI_MAX_OUTPUT_TOKENS ?? 4096);
  const maxOutputTokens =
    Number.isFinite(rawMaxTokens) && rawMaxTokens >= 128 && rawMaxTokens <= 16384 ? rawMaxTokens : 4096;

  const fallbackProvider = parseProviderName(env.AI_FALLBACK_PROVIDER);
  const fallbackModel = env.AI_FALLBACK_MODEL?.trim() || (fallbackProvider ? DEFAULT_MODELS[fallbackProvider] : undefined);

  return {
    provider,
    model,
    geminiApiKey,
    openaiApiKey,
    baseUrl,
    fallbackProvider,
    fallbackModel,
    timeoutMs,
    maxOutputTokens,
  };
}

export function getPublicAiStatus(env: Record<string, string | undefined> = process.env): AiPublicStatus {
  const cfg = loadAiEnvConfig(env);
  if (!cfg) {
    return {
      configured: false,
      provider: null,
      model: null,
      fallbackConfigured: false,
      fallbackProvider: null,
      reason: 'No server-side AI provider API key is configured.',
    };
  }

  const fallbackConfigured = Boolean(
    cfg.fallbackProvider &&
      ((cfg.fallbackProvider === 'gemini' && cfg.geminiApiKey) ||
        (cfg.fallbackProvider === 'openai' && cfg.openaiApiKey) ||
        (cfg.fallbackProvider === 'compatible' && cfg.baseUrl))
  );

  return {
    configured: true,
    provider: cfg.provider,
    model: cfg.model,
    fallbackConfigured,
    fallbackProvider: fallbackConfigured ? cfg.fallbackProvider ?? null : null,
  };
}

export function parseStructuredJsonResponse<T>(rawText: string, schema: z.ZodType<T>): T {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const jsonCandidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonCandidate);
  } catch (err) {
    throw new AiProviderError('AI_INVALID_RESPONSE', 'AI provider returned malformed JSON.', {
      cause: err,
    });
  }

  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new AiProviderError('AI_INVALID_RESPONSE', 'AI provider JSON did not match expected schema.', {
      cause: result.error,
    });
  }
  return result.data;
}
