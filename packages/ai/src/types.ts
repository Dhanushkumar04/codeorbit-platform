export type AiProviderName = 'gemini' | 'openai' | 'compatible';

export type AiRole = 'user' | 'assistant' | 'system';

export interface AiMessage {
  role: AiRole;
  content: string;
}

export interface AiUsage {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface AiModelConfig {
  provider: AiProviderName;
  model: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export interface AiGenerateRequest {
  systemInstruction: string;
  messages: AiMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  responseMimeType?: 'text/plain' | 'application/json';
  signal?: AbortSignal;
}

export interface AiGenerateResponse {
  text: string;
  provider: AiProviderName;
  model: string;
  usage?: AiUsage;
  finishReason?: string;
}

export interface AiStreamChunk {
  delta: string;
  done: boolean;
  provider: AiProviderName;
  model: string;
  usage?: AiUsage;
}

export interface AiPublicStatus {
  configured: boolean;
  provider: AiProviderName | null;
  model: string | null;
  fallbackConfigured: boolean;
  fallbackProvider: AiProviderName | null;
  reason?: string;
}
