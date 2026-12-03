# Known Limitations & Research Boundaries

1. **Authenticated & Paywalled Screens on `programiz.pro`:**
   - In accordance with legal/ethical REA rules, we did not create accounts, bypass paywalls, or inspect authenticated routes behind `app.programiz.pro/edge/course`, `app.programiz.pro/check-course-enroll/*`, or `PUT https://api.playground.programiz.pro/api/projects/python` (`401 Unauthorized` when unauthenticated).
   - Detailed behaviors of those internal screens (e.g., exact certificate PDF layout, internal admin CMS, instructor grading UI) are designed independently from public product descriptions, `/pricing`, `/for-educators`, and the 46 official Q&As on `/faq`.

2. **Language & SQL Execution Rollout (Phase 3):**
   - Phase 3 implements **10 programming languages** via Judge0 CE and a dedicated **SQLite 3** Online IDE at `/sql`.
   - The SQL IDE supports SQLite 3 dialect only; PostgreSQL and MySQL engines are not yet supported.
   - SQLite sessions are stored in server memory (`:memory:`) with a 30-minute idle TTL; server restarts reset active SQL playground sessions.
   - Judge0 CE's TypeScript (`5.6.2`, ID `101`) compiles without `@types/node`, so Node built-ins like `fs` require a `declare function require(...)` declaration.
   - Remaining languages (Kotlin, Swift, Ruby, R, Scala, Dart) and Code Visualizer are planned for subsequent phases.
   - Client-side Web Playground (`/playground/web`) runs inside `<iframe sandbox="allow-scripts">`; browser sandboxing cannot prevent CPU-bound infinite loops inside the preview tab from slowing down the user's tab, and ES module `import` across local `.ts`/`.js` files or npm package bundling is not supported without a bundler.
   - Anonymous project ownership in Phase 5 is bound to the browser's `codeorbit_owner_token` HTTP-only cookie until user authentication is introduced.

3. **Code Visualizer Language Coverage (Phase 6):**
   - Step-by-step execution tracing is implemented and verified for **Python** (`sys.settrace`) and **JavaScript** (`acorn` AST instrumentation). C, C++, Java, PHP, TypeScript, C#, Go, and Rust are not yet supported in `/visualizer`.
   - JavaScript visualizer does not trace `async`/`await`, generators, `class` methods, or arrow-function call-stack frames; Python visualizer does not trace multi-threaded code or interactive `input()` prompts mid-trace.
   - Trace output is capped at `250` events per run (`truncated: true` if exceeded).

4. **Homepage, Navigation & Tutorial Scope (Phase 8):**
   - Learning progress (`completedLessonIds`, `recentLessons`) is stored in browser `localStorage` and does not sync across devices until user authentication is implemented.
   - Tutorial catalog covers 5 languages (`Python` 25 complete beginner-to-intermediate lessons; `C` 9, `C++` 9, `Java` 9, `JavaScript` 10 core foundation lessons). Additional languages and reference libraries remain for future phases.
   - `JavaScript DOM Basics` example is marked illustrative-only in the Node.js runner because Node.js has no browser DOM (use `/playground/web` for live DOM execution).
   - Canonical URL is omitted from `metadata` until a production domain is configured.

5. **AI Tutor (sensAI) & AI Lab:**
   - Requires a configured server-side LLM API key (e.g., Gemini / OpenAI / Anthropic). Without an API key in environment config, AI endpoints will return a clear "AI provider not configured" status rather than fabricating responses.

9. **Programming Reference Scope (Phase 9):**
   - Covers 125 core API/language entries across Python (35), JavaScript (30), C (20), C++ (20), and Java (20); PHP, TypeScript, C#, Go, and Rust reference catalogs are not yet authored.
   - Reference search uses in-memory weighted substring matching across names, slugs, keywords, categories, and descriptions rather than a full-text search index.
