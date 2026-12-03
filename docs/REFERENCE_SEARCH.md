# Phase 9 — Reference Search Design

## Query API (`apps/web/src/lib/references/content/index.ts`)
`searchReferences(rawQuery, langFilter = 'all', categoryFilter = 'all')`:
- Trims and lowercases `rawQuery`; returns `[]` for empty queries.
- Filters by `language` (when `langFilter !== 'all'`) and `category` (when `categoryFilter !== 'all'`).
- Scores and ranks matches across:
  1. Exact / prefix `name` or `slug` match (`matchedField: 'name'`)
  2. `keywords` match (`matchedField: 'keyword'`)
  3. `category` match (`matchedField: 'category'`)
  4. `shortDescription` / `syntax` match (`matchedField: 'description'`)

## UI Integration
- **Global Search (`/reference`):** Searches all 125 entries with simultaneous language and category dropdown filters and one-click filter reset.
- **Scoped Search (`/reference/[language]`):** Searches within the selected language alongside category filter pills.
