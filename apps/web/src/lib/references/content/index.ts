import {
  ReferenceEntry,
  ReferenceLanguageId,
  ReferenceLanguageOverview,
  ReferenceSearchResult,
} from '@codeorbit/shared';
import { REFERENCE_LANGUAGES } from './languages';
import { PYTHON_REFS } from './pythonRefs';
import { JAVASCRIPT_REFS } from './javascriptRefs';
import { C_REFS } from './cRefs';
import { CPP_REFS } from './cppRefs';
import { JAVA_REFS } from './javaRefs';

const REFS_BY_LANGUAGE: Record<ReferenceLanguageId, ReferenceEntry[]> = {
  python: PYTHON_REFS,
  javascript: JAVASCRIPT_REFS,
  c: C_REFS,
  cpp: CPP_REFS,
  java: JAVA_REFS,
};

export function getReferenceLanguages(): ReferenceLanguageOverview[] {
  return REFERENCE_LANGUAGES;
}

export function getReferenceLanguage(
  lang: string
): ReferenceLanguageOverview | undefined {
  return REFERENCE_LANGUAGES.find((l) => l.id === lang);
}

export function getReferencesForLanguage(lang: string): ReferenceEntry[] {
  if (lang in REFS_BY_LANGUAGE) {
    return REFS_BY_LANGUAGE[lang as ReferenceLanguageId];
  }
  return [];
}

export function getReferenceEntry(
  lang: string,
  slug: string
): ReferenceEntry | undefined {
  return getReferencesForLanguage(lang).find((e) => e.slug === slug);
}

export function getAllReferenceEntries(): ReferenceEntry[] {
  return REFERENCE_LANGUAGES.flatMap((l) => getReferencesForLanguage(l.id));
}

export function searchReferences(
  rawQuery: string,
  langFilter?: ReferenceLanguageId | 'all',
  categoryFilter?: string
): ReferenceSearchResult[] {
  const q = rawQuery.trim().toLowerCase();
  const langs =
    langFilter && langFilter !== 'all'
      ? REFERENCE_LANGUAGES.filter((l) => l.id === langFilter)
      : REFERENCE_LANGUAGES;

  const results: ReferenceSearchResult[] = [];

  for (const lang of langs) {
    const entries = getReferencesForLanguage(lang.id);
    for (const entry of entries) {
      if (categoryFilter && categoryFilter !== 'all' && entry.category !== categoryFilter) {
        continue;
      }
      if (!q) {
        if (categoryFilter && categoryFilter !== 'all') {
          results.push({ entry, languageName: lang.name, matchedField: 'category' });
        }
        continue;
      }

      if (
        entry.name.toLowerCase().includes(q) ||
        entry.slug.toLowerCase().includes(q)
      ) {
        results.push({ entry, languageName: lang.name, matchedField: 'name' });
      } else if (entry.keywords.some((k) => k.toLowerCase().includes(q))) {
        results.push({ entry, languageName: lang.name, matchedField: 'keyword' });
      } else if (
        entry.category.toLowerCase().includes(q) ||
        lang.name.toLowerCase().includes(q)
      ) {
        results.push({ entry, languageName: lang.name, matchedField: 'category' });
      } else if (
        entry.shortDescription.toLowerCase().includes(q) ||
        entry.syntax.toLowerCase().includes(q)
      ) {
        results.push({ entry, languageName: lang.name, matchedField: 'description' });
      }
    }
  }

  return results;
}
