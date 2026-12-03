# Phase 9 — Reference, Tutorial, Compiler & Visualizer Integration

## Cross-Linking
- **Reference -> Tutorials:** Each `ReferenceEntry` lists `relatedTutorialSlugs` resolved via `getLesson(lang.id, slug)` in `apps/web/src/app/reference/[language]/[slug]/page.tsx` and rendered as links to `/learn/[language]/[slug]`.
- **Reference -> Reference:** Each `ReferenceEntry` lists `relatedSlugs` rendered as chips linking to `/reference/[language]/[slug]`.
- **Reference -> Official Docs:** Every language overview and entry links to its official documentation (`docs.python.org`, MDN, `en.cppreference.com`, `docs.oracle.com`).
- **Reference -> Compiler & Visualizer:** `ReferenceEntryView` embeds `InteractiveLessonExample` (`POST /api/execute` via Judge0 CE) and enables `Visualize Execution` for Python and JavaScript entries, plus an `Open <Language> Compiler` link.
- **Tutorials -> Reference:** `LearnDashboard` includes a `Reference Docs` button linking to `/reference`.
