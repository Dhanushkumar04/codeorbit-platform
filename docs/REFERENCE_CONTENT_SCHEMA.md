# Phase 9 — Reference Content Schema & Coverage

## Shared Schema (`packages/shared/src/references.ts`)
- `ReferenceLanguageIdSchema`: `'python' | 'javascript' | 'c' | 'cpp' | 'java'`
- `ReferenceParameterSchema`: `{ name, type, required, description }`
- `ReferenceExampleSchema`: `{ title, code, expectedOutput, executable, stdin? }`
- `ReferenceEntrySchema`: `{ id, language, category, name, slug, shortDescription, syntax, parameters, returnValue, returnType, notes, compatibility, commonMistake?, example, relatedSlugs, relatedTutorialSlugs, officialDocUrl, keywords }`
- `ReferenceLanguageOverview`: `{ id, name, compilerLanguageId, visualizerSupported, description, categories, popularSlugs, officialDocsLabel, officialDocsUrl }`

## Content Coverage (125 Verified Entries)
| Language | Entries | Source File |
| --- | ---: | --- |
| Python | 35 | `apps/web/src/lib/references/content/pythonRefs.ts` |
| JavaScript | 30 | `apps/web/src/lib/references/content/javascriptRefs.ts` |
| C | 20 | `apps/web/src/lib/references/content/cRefs.ts` |
| C++ | 20 | `apps/web/src/lib/references/content/cppRefs.ts` |
| Java | 20 | `apps/web/src/lib/references/content/javaRefs.ts` |
| **Total** | **125** | `apps/web/src/lib/references/content/index.ts` |

Every entry is validated against `ReferenceEntrySchema` in `apps/web/src/test/references.test.ts` with unique `id` and `(language, slug)` pairs.
