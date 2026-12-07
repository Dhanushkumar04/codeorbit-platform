import { AiProviderError, isAiProviderError } from './errors';
import { AiEnvConfig, loadAiEnvConfig } from './modelConfig';
import { AiProvider } from './provider';
import { createCompatibleProvider } from './providers/compatible';
import { GeminiAiProvider } from './providers/gemini';
import { OpenAiProvider } from './providers/openai';
import { AiGenerateRequest, AiGenerateResponse, AiProviderName, AiStreamChunk } from './types';

function instantiateProvider(
  name: AiProviderName,
  model: string,
  cfg: AiEnvConfig
): AiProvider | null {
  if (name === 'gemini' && cfg.geminiApiKey) {
    return new GeminiAiProvider({
      apiKey: cfg.geminiApiKey,
      model,
      defaultTimeoutMs: cfg.timeoutMs,
      defaultMaxOutputTokens: cfg.maxOutputTokens,
    });
  }
  if (name === 'openai' && cfg.openaiApiKey) {
    return new OpenAiProvider({
      providerName: 'openai',
      apiKey: cfg.openaiApiKey,
      model,
      defaultTimeoutMs: cfg.timeoutMs,
      defaultMaxOutputTokens: cfg.maxOutputTokens,
    });
  }
  if (name === 'compatible' && cfg.baseUrl) {
    return createCompatibleProvider({
      baseUrl: cfg.baseUrl,
      apiKey: cfg.openaiApiKey,
      model,
      defaultTimeoutMs: cfg.timeoutMs,
      defaultMaxOutputTokens: cfg.maxOutputTokens,
    });
  }
  return null;
}

export function createAiProvider(env: Record<string, string | undefined> = process.env): {
  primary: AiProvider;
  fallback: AiProvider | null;
} {
  const cfg = loadAiEnvConfig(env);
  if (!cfg) {
    throw new AiProviderError(
      'AI_NOT_CONFIGURED',
      'AI features require a server-side provider API key (GEMINI_API_KEY, OPENAI_API_KEY, or AI_BASE_URL).'
    );
  }

  const primary = instantiateProvider(cfg.provider, cfg.model, cfg);
  if (!primary) {
    throw new AiProviderError('AI_NOT_CONFIGURED', `Primary AI provider "${cfg.provider}" is not configured.`);
  }

  const fallback =
    cfg.fallbackProvider && cfg.fallbackProvider !== cfg.provider && cfg.fallbackModel
      ? instantiateProvider(cfg.fallbackProvider, cfg.fallbackModel, cfg)
      : null;

  return { primary, fallback };
}

export async function generateWithFallback(
  request: AiGenerateRequest,
  env: Record<string, string | undefined> = process.env
): Promise<AiGenerateResponse> {
  const { primary, fallback } = createAiProvider(env);
  try {
    return await primary.generateText(request);
  } catch (err) {
    if (fallback && isAiProviderError(err) && err.retryable) {
      return await fallback.generateText(request);
    }
    throw err;
  }
}

export async function* streamWithFallback(
  request: AiGenerateRequest,
  env: Record<string, string | undefined> = process.env
): AsyncIterable<AiStreamChunk> {
  const { primary, fallback } = createAiProvider(env);
  let yieldedAny = false;
  try {
    for await (const chunk of primary.streamText(request)) {
      if (chunk.delta) yieldedAny = true;
      yield chunk;
    }
  } catch (err) {
    if (!yieldedAny && fallback && isAiProviderError(err) && err.retryable) {
      for await (const chunk of fallback.streamText(request)) {
        yield chunk;
      }
      return;
    }
    throw err;
  }
}
