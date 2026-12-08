import { AiProviderError } from '../errors';
import { AiProvider } from '../provider';
import { AiGenerateRequest, AiGenerateResponse, AiStreamChunk, AiUsage } from '../types';

export interface GeminiProviderOptions {
  apiKey: string;
  model: string;
  defaultTimeoutMs?: number;
  defaultMaxOutputTokens?: number;
}

function buildGeminiPayload(request: AiGenerateRequest, defaultMaxOutputTokens: number) {
  return {
    systemInstruction: {
      parts: [{ text: request.systemInstruction }],
    },
    contents: request.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
    generationConfig: {
      temperature: request.temperature ?? 0.4,
      maxOutputTokens: request.maxOutputTokens ?? defaultMaxOutputTokens,
      ...(request.responseMimeType === 'application/json'
        ? { responseMimeType: 'application/json' }
        : {}),
    },
  };
}

function mapGeminiUsage(meta?: {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  totalTokenCount?: number;
}): AiUsage | undefined {
  if (!meta) return undefined;
  return {
    inputTokens: meta.promptTokenCount,
    outputTokens: meta.candidatesTokenCount,
    totalTokens: meta.totalTokenCount,
  };
}

function mapHttpError(status: number, bodyText: string): AiProviderError {
  if (status === 429) {
    return new AiProviderError('AI_RATE_LIMITED', 'Gemini API rate limit reached. Please retry shortly.', {
      retryable: true,
    });
  }
  if (status === 400 && /token|context|length/i.test(bodyText)) {
    return new AiProviderError('AI_CONTEXT_TOO_LARGE', 'Prompt exceeds the model context limit.');
  }
  if (status === 401 || status === 403) {
    return new AiProviderError('AI_PROVIDER_ERROR', 'Gemini API authentication failed.');
  }
  return new AiProviderError('AI_PROVIDER_ERROR', `Gemini API request failed with status ${status}.`, {
    retryable: status >= 500,
  });
}

function withTimeoutSignal(timeoutMs: number, externalSignal?: AbortSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('TIMEOUT')), timeoutMs);
  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onExternalAbort);
    },
  };
}

export class GeminiAiProvider implements AiProvider {
  readonly name = 'gemini' as const;
  readonly model: string;
  private readonly apiKey: string;
  private readonly defaultTimeoutMs: number;
  private readonly defaultMaxOutputTokens: number;

  constructor(options: GeminiProviderOptions) {
    this.apiKey = options.apiKey;
    this.model = options.model;
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 60000;
    this.defaultMaxOutputTokens = options.defaultMaxOutputTokens ?? 4096;
  }

  async generateText(request: AiGenerateRequest): Promise<AiGenerateResponse> {
    const timeoutMs = request.timeoutMs ?? this.defaultTimeoutMs;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const { signal, cleanup } = withTimeoutSignal(timeoutMs, request.signal);
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildGeminiPayload(request, this.defaultMaxOutputTokens)),
          signal,
        });

        if (!response.ok) {
          const errText = await response.text().catch(() => '');
          if (response.status >= 500 && attempt < maxAttempts && !request.signal?.aborted) {
            await new Promise((r) => setTimeout(r, attempt * 600));
            continue;
          }
          throw mapHttpError(response.status, errText);
        }

        const data = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
            finishReason?: string;
          }>;
          usageMetadata?: {
            promptTokenCount?: number;
            candidatesTokenCount?: number;
            totalTokenCount?: number;
          };
        };

        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
        if (!text.trim()) {
          throw new AiProviderError('AI_INVALID_RESPONSE', 'Gemini returned an empty response.');
        }

        return {
          text,
          provider: this.name,
          model: this.model,
          usage: mapGeminiUsage(data.usageMetadata),
          finishReason: data.candidates?.[0]?.finishReason,
        };
      } catch (err) {
        if (err instanceof AiProviderError) throw err;
        if (err instanceof Error && err.name === 'AbortError') {
          throw new AiProviderError('AI_PROVIDER_TIMEOUT', 'Gemini request timed out or was cancelled.', {
            cause: err,
          });
        }
        if (attempt < maxAttempts && !request.signal?.aborted) {
          await new Promise((r) => setTimeout(r, attempt * 600));
          continue;
        }
        throw new AiProviderError('AI_PROVIDER_ERROR', 'Failed to reach Gemini API.', { cause: err });
      } finally {
        cleanup();
      }
    }

    throw new AiProviderError('AI_PROVIDER_ERROR', 'Gemini API request failed after retries.');
  }

  async *streamText(request: AiGenerateRequest): AsyncIterable<AiStreamChunk> {
    const timeoutMs = request.timeoutMs ?? this.defaultTimeoutMs;
    const { signal, cleanup } = withTimeoutSignal(timeoutMs, request.signal);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(this.apiKey)}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildGeminiPayload(request, this.defaultMaxOutputTokens)),
        signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw mapHttpError(response.status, errText);
      }

      if (!response.body) {
        throw new AiProviderError('AI_INVALID_RESPONSE', 'Gemini stream response had no body.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let lastUsage: AiUsage | undefined;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;

          try {
            const parsed = JSON.parse(payload) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
              usageMetadata?: {
                promptTokenCount?: number;
                candidatesTokenCount?: number;
                totalTokenCount?: number;
              };
            };
            if (parsed.usageMetadata) {
              lastUsage = mapGeminiUsage(parsed.usageMetadata);
            }
            const delta = parsed.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
            if (delta) {
              yield {
                delta,
                done: false,
                provider: this.name,
                model: this.model,
                usage: lastUsage,
              };
            }
          } catch {
            // Skip malformed SSE keepalive/partial lines
          }
        }
      }

      yield {
        delta: '',
        done: true,
        provider: this.name,
        model: this.model,
        usage: lastUsage,
      };
    } catch (err) {
      if (err instanceof AiProviderError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiProviderError('AI_PROVIDER_TIMEOUT', 'Gemini stream timed out or was cancelled.', {
          cause: err,
        });
      }
      throw new AiProviderError('AI_PROVIDER_ERROR', 'Gemini streaming failed.', { cause: err });
    } finally {
      cleanup();
    }
  }
}
