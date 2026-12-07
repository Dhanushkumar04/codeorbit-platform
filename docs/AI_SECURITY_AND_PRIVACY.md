# AI Security, Privacy & Usage Management

## Credential & Endpoint Protection

- API keys (`GEMINI_API_KEY`, `OPENAI_API_KEY`) and `AI_BASE_URL` are read exclusively server-side; zero `NEXT_PUBLIC_` AI secrets exist.
- `createCompatibleProvider` validates `http:`/`https:` on server env `AI_BASE_URL`; request payloads cannot specify arbitrary provider URLs.

## Rate Limiting & PRO Entitlement (`apps/web/src/lib/ai/guard.ts`)

Enforced server-side before any AI provider call, using `ai_usage_events` and `isProDemoModeActive()`:
- `ai_tutor`: 20/day (Free), 200/day (PRO)
- `ai_lab`: 15/day (Free), 150/day (PRO)
- `sensai_insights`: 10/day (Free), 100/day (PRO)
- `sensai_roadmap`: 5/day (Free), 50/day (PRO)

## Ownership & Data Minimization

- All conversations (`ai_conversations`), AI Lab sessions (`ai_lab_sessions`), assessments (`sensai_assessments`), and roadmaps (`sensai_roadmaps`) are isolated by anonymous `owner_token` cookies (`resolveOwnerToken`).
- User code and attached context are treated as untrusted data inside system prompts and bounded by Zod length limits (`message <= 4000`, `sourceCode <= 25000`, `code context <= 8000`).
