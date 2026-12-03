# Phase 9 — Programming Reference Platform Architecture

## Overview
CodeOrbit's Programming Reference Platform provides structured, searchable API and language reference documentation with runnable interactive examples across 5 core languages (`python`, `javascript`, `c`, `cpp`, `java`).

## Routes
- `/reference` (`apps/web/src/app/reference/page.tsx`): Reference hub with global search, language & category filters, language overview cards, and popular reference topics.
- `/reference/[language]` (`apps/web/src/app/reference/[language]/page.tsx`): Language-scoped reference index with popular entries, scoped search, category filter pills, and categorized topic cards. Statically generated via `generateStaticParams()`.
- `/reference/[language]/[slug]` (`apps/web/src/app/reference/[language]/[slug]/page.tsx`): 3-column reference entry page with left categorized sidebar (+ mobile drawer), main documentation (syntax, parameters table, return value, runnable example, notes, common mistake, related resources), and right on-page Table of Contents. Statically generated for all 125 entries.

## Components (`apps/web/src/components/reference/`)
- `ReferenceLandingView.tsx`: Hub UI with search, language/category filters, and empty-state reset.
- `LanguageReferenceView.tsx`: Language index UI with category pills and scoped search.
- `ReferenceEntryView.tsx`: Entry reader UI reusing `InteractiveLessonExample` (`POST /api/execute` -> Judge0 CE, plus `Visualize Execution` for Python and JavaScript).

## Navigation Integration
- `PublicHeader.tsx`: Added `Reference` (`/reference`) to `NAV_ITEMS`.
- `PublicFooter.tsx`: Added `Programming Reference` (`/reference`).
- `LearnDashboard.tsx`: Added `Reference Docs` link to `/reference`.
- `ReferenceSection.tsx` on `/`: Displays the 125-entry Reference showcase on the homepage.
