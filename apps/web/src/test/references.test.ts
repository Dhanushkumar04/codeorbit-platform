import { describe, expect, it } from 'vitest';
import { ReferenceEntrySchema } from '@codeorbit/shared';
import {
  getAllReferenceEntries,
  getReferenceEntry,
  getReferenceLanguage,
  getReferenceLanguages,
  getReferencesForLanguage,
  searchReferences,
} from '@/lib/references/content';
import { getLesson } from '@/lib/tutorials/content';

describe('Reference Platform Content & Search', () => {
  it('provides all 5 languages with exact expected entry counts totaling 125', () => {
    const languages = getReferenceLanguages();
    expect(languages.map((l) => l.id)).toEqual([
      'python',
      'javascript',
      'c',
      'cpp',
      'java',
    ]);

    const expectedCounts: Record<string, number> = {
      python: 35,
      javascript: 30,
      c: 20,
      cpp: 20,
      java: 20,
    };

    let total = 0;
    for (const lang of languages) {
      const entries = getReferencesForLanguage(lang.id);
      expect(entries.length).toBe(expectedCounts[lang.id]);
      total += entries.length;
    }

    expect(total).toBe(125);
    expect(getAllReferenceEntries().length).toBe(125);
  });

  it('validates every reference entry against ReferenceEntrySchema with unique IDs and slugs', () => {
    const all = getAllReferenceEntries();
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();

    for (const entry of all) {
      const parsed = ReferenceEntrySchema.safeParse(entry);
      expect(parsed.success, `Invalid entry: ${entry.id}`).toBe(true);

      expect(seenIds.has(entry.id), `Duplicate ID: ${entry.id}`).toBe(false);
      seenIds.add(entry.id);

      const key = `${entry.language}:${entry.slug}`;
      expect(seenKeys.has(key), `Duplicate slug: ${key}`).toBe(false);
      seenKeys.add(key);

      expect(entry.example.code.trim().length).toBeGreaterThan(0);
      expect(entry.example.executable).toBe(true);
    }
  });

  it('resolves popularSlugs, relatedSlugs, and relatedTutorialSlugs cleanly', () => {
    const languages = getReferenceLanguages();
    for (const lang of languages) {
      expect(getReferenceLanguage(lang.id)).toBeDefined();
      for (const slug of lang.popularSlugs) {
        expect(
          getReferenceEntry(lang.id, slug),
          `Missing popularSlug ${lang.id}/${slug}`
        ).toBeDefined();
      }
    }

    const all = getAllReferenceEntries();
    for (const entry of all) {
      for (const relSlug of entry.relatedSlugs) {
        expect(
          getReferenceEntry(entry.language, relSlug),
          `Missing relatedSlug ${entry.language}/${relSlug} from ${entry.id}`
        ).toBeDefined();
      }
      for (const tutSlug of entry.relatedTutorialSlugs) {
        expect(
          getLesson(entry.language, tutSlug),
          `Missing relatedTutorialSlug ${entry.language}/${tutSlug} from ${entry.id}`
        ).toBeDefined();
      }
    }
  });

  it('supports global search, language filtering, category filtering, and empty queries', () => {
    expect(searchReferences('')).toEqual([]);
    expect(searchReferences('   ')).toEqual([]);

    const lenResults = searchReferences('len');
    expect(lenResults.length).toBeGreaterThan(0);
    expect(lenResults[0].entry.slug).toBe('len');

    const pyOnly = searchReferences('map', 'python');
    expect(pyOnly.every((r) => r.entry.language === 'python')).toBe(true);

    const jsOnly = searchReferences('map', 'javascript');
    expect(jsOnly.some((r) => r.entry.slug === 'map')).toBe(true);

    const cPrintf = searchReferences('printf', 'c', 'Input/Output');
    expect(cPrintf.length).toBeGreaterThan(0);
    expect(cPrintf[0].entry.slug).toBe('printf');

    const none = searchReferences('zzzznonexistentkeyword123');
    expect(none).toEqual([]);
  });
});
