# Known Limitations & Research Boundaries

1. **Authenticated & Paywalled Screens on `programiz.pro`:**
   - In accordance with legal/ethical REA rules, we did not create accounts, bypass paywalls, or inspect authenticated routes behind `app.programiz.pro/edge/course`, `app.programiz.pro/check-course-enroll/*`, or `PUT https://api.playground.programiz.pro/api/projects/python` (`401 Unauthorized` when unauthenticated).
   - Detailed behaviors of those internal screens (e.g., exact certificate PDF layout, internal admin CMS, instructor grading UI) are designed independently from public product descriptions, `/pricing`, `/for-educators`, and the 46 official Q&As on `/faq`.

2. **Language Execution Rollout (Phase 2):**
   - Phase 2 implements and verifies **10 core languages** (`Python`, `C`, `C++`, `Java`, `JavaScript`, `PHP`, `TypeScript`, `C#`, `Go`, `Rust`) via Judge0 CE (`https://ce.judge0.com`).
   - Judge0 CE's TypeScript (`5.6.2`, ID `101`) compiles without `@types/node`, so Node built-ins like `fs` require a `declare function require(...)` declaration.
   - Remaining languages (Kotlin, Swift, Ruby, R, Scala, Dart) and specialized **SQL** / **HTML-CSS-JS** workspaces are planned for subsequent phases and are not yet enabled in `LANGUAGE_REGISTRY`.
   - Public `ce.judge0.com` is subject to upstream rate limits; for high-volume production traffic, configure a dedicated `JUDGE0_API_URL` / `JUDGE0_AUTH_TOKEN` or `JUDGE0_RAPIDAPI_KEY` in `.env.local`.

3. **Code Visualizer Language Coverage:**
   - Genuine execution-trace visualization requires language-specific instrumentation (`sys.settrace` for Python, AST/inspector for JS, GDB/MI for C). Languages without an instrumented tracer will be marked unsupported for visualization until their tracer adapter is implemented.

4. **Payment Processing & Live LMS Sync:**
   - Subscription entitlements and LMS adapter interfaces (`Canvas`, `Blackboard`, `Moodle`) will be built cleanly on the backend, but live payment gateway webhooks (Stripe/Razorpay) and live institutional LMS credentials will remain disabled until explicitly configured by the product owner.

5. **AI Tutor (sensAI) & AI Lab:**
   - Requires a configured server-side LLM API key (e.g., Gemini / OpenAI / Anthropic). Without an API key in environment config, AI endpoints will return a clear "AI provider not configured" status rather than fabricating responses.
