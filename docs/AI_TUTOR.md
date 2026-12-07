# AI Tutor System

## Routes & APIs

- **Pages:** `/ai-tutor`, `/ai-tutor/chat/[conversationId]`, `/ai-tutor/history`, `/ai-tutor/settings`
- **APIs:**
  - `GET / POST /api/ai-tutor/conversations`
  - `GET / PATCH / DELETE /api/ai-tutor/conversations/[id]`
  - `POST /api/ai-tutor/chat`
  - `POST /api/ai-tutor/chat/stream` (SSE streaming with `AbortController` cancellation)
  - `POST /api/ai-tutor/regenerate`

## Tutor Modes (`TUTOR_PROMPT_VERSION = 1.0.0`)

1. `beginner` — Beginner Mode
2. `concept` — Concept Explanation
3. `debugging` — Debugging Mode
4. `interview` — Interview Prep
5. `code_review` — Code Review
6. `hint` — Hint Mode (progressive hints without immediately revealing full solutions)
7. `sql` — SQL Tutor

## Persistence & Context Window

- Stored in `ai_conversations` and `ai_messages` in `phase13.db` with `owner_token` isolation.
- Sends a bounded window of the most recent 12 messages (`MAX_CONTEXT_MESSAGES = 12`) plus optional validated `AiContextAttachment`.
