export type AiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_RATE_LIMITED'
  | 'AI_PROVIDER_TIMEOUT'
  | 'AI_PROVIDER_ERROR'
  | 'AI_INVALID_RESPONSE'
  | 'AI_CONTEXT_TOO_LARGE'
  | 'AI_REQUEST_INVALID';

export class AiProviderError extends Error {
  readonly code: AiErrorCode;
  readonly statusCode: number;
  readonly retryable: boolean;

  constructor(
    code: AiErrorCode,
    message: string,
    options?: { statusCode?: number; retryable?: boolean; cause?: unknown }
  ) {
    super(message);
    this.name = 'AiProviderError';
    this.code = code;
    this.statusCode = options?.statusCode ?? defaultStatusForCode(code);
    this.retryable = options?.retryable ?? false;
    if (options?.cause !== undefined) {
      this.cause = options.cause;
    }
  }
}

function defaultStatusForCode(code: AiErrorCode): number {
  switch (code) {
    case 'AI_NOT_CONFIGURED':
      return 503;
    case 'AI_RATE_LIMITED':
      return 429;
    case 'AI_PROVIDER_TIMEOUT':
      return 504;
    case 'AI_CONTEXT_TOO_LARGE':
    case 'AI_REQUEST_INVALID':
      return 400;
    case 'AI_INVALID_RESPONSE':
      return 502;
    case 'AI_PROVIDER_ERROR':
    default:
      return 502;
  }
}

export function isAiProviderError(err: unknown): err is AiProviderError {
  return err instanceof AiProviderError;
}
