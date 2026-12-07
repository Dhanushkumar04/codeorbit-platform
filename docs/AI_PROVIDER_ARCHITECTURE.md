# AI Provider Architecture (`packages/ai`)

## Supported Providers

`packages/ai` implements a unified `AiProvider` interface (`generateText`, `streamText`) using Node.js 22 native `fetch` and `ReadableStream`:

1. **Google Gemini (`gemini`):** `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` and `:streamGenerateContent?alt=sse` (default model: `gemini-2.5-flash`).
2. **OpenAI (`openai`):** `https://api.openai.com/v1/chat/completions` (default model: `gpt-4o-mini`).
3. **OpenAI-Compatible (`compatible`):** Configurable `AI_BASE_URL` (server-side env only, validated as `http:`/`https:`).

## Environment Variables (Server-Side Only)

See `.env.example`:
- `AI_PROVIDER` (`gemini` | `openai` | `compatible`)
- `AI_MODEL`
- `GEMINI_API_KEY`
- `OPENAI_API_KEY`
- `AI_BASE_URL`
- `AI_FALLBACK_PROVIDER`, `AI_FALLBACK_MODEL`
- `AI_REQUEST_TIMEOUT_MS` (default `60000`)
- `AI_MAX_OUTPUT_TOKENS` (default `4096`)

## Fallback & Error Handling

- `generateWithFallback` and `streamWithFallback` retry against the configured fallback provider only on retryable `AiProviderError` failures (`AI_RATE_LIMITED`, 5xx `AI_PROVIDER_ERROR`).
- When no provider key is configured, `getPublicAiStatus()` returns `configured: false` and APIs return `AI_NOT_CONFIGURED` (`503`) without fabricating responses.
