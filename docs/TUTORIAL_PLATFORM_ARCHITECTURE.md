# Tutorial Platform Architecture (Phase 8)

CodeOrbit's Tutorial Platform (`/learn`) is built on Next.js App Router dynamic routes backed by strongly typed lesson catalogs in `apps/web/src/lib/tutorials/content/`.

## Routes
- `/learn`: Learning Dashboard (`LearnDashboard.tsx`) with live search, 5 language track cards, real local progress bars, Recently Viewed / Resume Learning, and getting-started state.
- `/learn/[language]`: Language Track Hub (`LanguageTrackView.tsx`) displaying chapters, lesson list, completion checkmarks, and links to Compiler / Visualizer.
- `/learn/[language]/[slug]`: Dynamic Lesson Reader (`LessonReader.tsx`) with Left Chapter Sidebar (`LessonSidebar.tsx`), Main Content + Interactive Examples + Practice Exercise, Previous/Next navigation, and Right Table of Contents (`LessonTocSidebar.tsx`).

## Language Coverage (`62` Total Lessons)
- **Python (`25` lessons):** Complete beginner-to-intermediate track across 6 chapters.
- **C (`9` lessons):** Core foundations track (Introduction through Arrays).
- **C++ (`9` lessons):** Core foundations track (Introduction through Arrays).
- **Java (`9` lessons):** Core foundations track (Introduction through Arrays).
- **JavaScript (`10` lessons):** Core foundations track (Introduction through DOM Basics).
