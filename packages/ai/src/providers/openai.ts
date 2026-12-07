import { AiProviderError } from '../errors';
import { AiProvider } from '../provider';
import { AiGenerateRequest, AiGenerateResponse, AiProviderName, AiStreamChunk, AiUsage } from '../types';

export interface OpenAiLikeOptions {
  providerName?: AiProviderName;
  apiKey?: string;
  baseUrl?: string;
  model: string;
  defaultTimeoutMs?: number;
  defaultMaxOutputTokens?: number;
}

function buildOpenAiPayload(request: AiGenerateRequest, model: string, defaultMaxOutputTokens: number, stream: boolean) {
  return {
    model,
    stream,
    temperature: request.temperature ?? 0.4,
    max_tokens: request.maxOutputTokens ?? defaultMaxOutputTokens,
    ...(request.responseMimeType === 'application/json' ? { response_format: { type: 'json_object' } } : {}),
    messages: [
      { role: 'system', content: request.systemInstruction },
      ...request.messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role, content: m.content })),
    ],
  };
}

function mapHttpError(providerLabel: string, status: number, bodyText: string): AiProviderError {
  if (status === 429) {
    return new AiProviderError('AI_RATE_LIMITED', `${providerLabel} rate limit reached. Please retry shortly.`, {
      retryable: true,
    });
  }
  if (status === 400 && /context|length|token/i.test(bodyText)) {
    return new AiProviderError('AI_CONTEXT_TOO_LARGE', 'Prompt exceeds the model context limit.');
  }
  if (status === 401 || status === 403) {
    return new AiProviderError('AI_PROVIDER_ERROR', `${providerLabel} authentication failed.`);
  }
  return new AiProviderError('AI_PROVIDER_ERROR', `${providerLabel} request failed with status ${status}.`, {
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

export class OpenAiProvider implements AiProvider {
  readonly name: AiProviderName;
  readonly model: string;
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly defaultTimeoutMs: number;
  private readonly defaultMaxOutputTokens: number;

  constructor(options: OpenAiLikeOptions) {
    this.name = options.providerName ?? 'openai';
    this.model = options.model;
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl ?? 'https://api.openai.com/v1').replace(/\/+$/, '');
    this.defaultTimeoutMs = options.defaultTimeoutMs ?? 60000;
    this.defaultMaxOutputTokens = options.defaultMaxOutputTokens ?? 4096;
  }

  private headers(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
    };
  }

  async generateText(request: AiGenerateRequest): Promise<AiGenerateResponse> {
    const timeoutMs = request.timeoutMs ?? this.defaultTimeoutMs;
    const { signal, cleanup } = withTimeoutSignal(timeoutMs, request.signal);
    const url = `${this.baseUrl}/chat/completions`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(buildOpenAiPayload(request, this.model, this.defaultMaxOutputTokens, false)),
        signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw mapHttpError(this.name, response.status, errText);
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
      };

      const text = data.choices?.[0]?.message?.content ?? '';
      if (!text.trim()) {
        throw new AiProviderError('AI_INVALID_RESPONSE', `${this.name} returned an empty response.`);
      }

      const usage: AiUsage | undefined = data.usage
        ? {
            inputTokens: data.usage.prompt_tokens,
            outputTokens: data.usage.completion_tokens,
            totalTokens: data.usage.total_tokens,
          }
        : undefined;

      return {
        text,
        provider: this.name,
        model: this.model,
        usage,
        finishReason: data.choices?.[0]?.finish_reason,
      };
    } catch (err) {
      if (err instanceof AiProviderError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiProviderError('AI_PROVIDER_TIMEOUT', `${this.name} request timed out or was cancelled.`, {
          cause: err,
        });
      }
      throw new AiProviderError('AI_PROVIDER_ERROR', `Failed to reach ${this.name} API.`, { cause: err });
    } finally {
      cleanup();
    }
  }

  async *streamText(request: AiGenerateRequest): AsyncIterable<AiStreamChunk> {
    const timeoutMs = request.timeoutMs ?? this.defaultTimeoutMs;
    const { signal, cleanup } = withTimeoutSignal(timeoutMs, request.signal);
    const url = `${this.baseUrl}/chat/completions`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: this.headers(),
        body: JSON.stringify(buildOpenAiPayload(request, this.model, this.defaultMaxOutputTokens, true)),
        signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw mapHttpError(this.name, response.status, errText);
      }

      if (!response.body) {
        throw new AiProviderError('AI_INVALID_RESPONSE', `${this.name} stream response had no body.`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          if (payload === '[DONE]') {
            yield { delta: '', done: true, provider: this.name, model: this.model };
            return;
          }

          try {
            const parsed = JSON.parse(payload) as {
              choices?: Array<{ delta?: { content?: string } }>;
            };
            const delta = parsed.choices?.[0]?.delta?.content ?? '';
            if (delta) {
              yield { delta, done: false, provider: this.name, model: this.model };
            }
          } catch {
            // Skip partial SSE chunks
          }
        }
      }

      yield { delta: '', done: true, provider: this.name, model: this.model };
    } catch (err) {
      if (err instanceof AiProviderError) throw err;
      if (err instanceof Error && err.name === 'AbortError') {
        throw new AiProviderError('AI_PROVIDER_TIMEOUT', `${this.name} stream timed out or was cancelled.`, {
          cause: err,
        });
      }
      throw new AiProviderError('AI_PROVIDER_ERROR', `${this.name} streaming failed.`, { cause: err });
    } finally {
      cleanup();
    }
  }
}
