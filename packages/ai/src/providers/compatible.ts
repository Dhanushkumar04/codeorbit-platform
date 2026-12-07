import { AiProviderError } from '../errors';
import { OpenAiProvider } from './openai';

export interface CompatibleProviderOptions {
  baseUrl: string;
  apiKey?: string;
  model: string;
  defaultTimeoutMs?: number;
  defaultMaxOutputTokens?: number;
}

export function createCompatibleProvider(options: CompatibleProviderOptions): OpenAiProvider {
  let parsed: URL;
  try {
    parsed = new URL(options.baseUrl);
  } catch {
    throw new AiProviderError('AI_NOT_CONFIGURED', 'Invalid AI_BASE_URL configured on server.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new AiProviderError('AI_NOT_CONFIGURED', 'AI_BASE_URL must use http or https.');
  }

  return new OpenAiProvider({
    providerName: 'compatible',
    baseUrl: options.baseUrl,
    apiKey: options.apiKey,
    model: options.model,
    defaultTimeoutMs: options.defaultTimeoutMs,
    defaultMaxOutputTokens: options.defaultMaxOutputTokens,
  });
}
