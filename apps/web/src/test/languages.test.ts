import { describe, expect, it } from 'vitest';
import {
  ExecuteRequestSchema,
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
} from '@codeorbit/shared';

describe('Language Registry & Validation Schemas', () => {
  it('registers all 10 Phase 1 + Phase 2 languages', () => {
    const ids = SUPPORTED_LANGUAGES.map((l) => l.id);
    expect(ids).toEqual([
      'python',
      'c',
      'cpp',
      'java',
      'javascript',
      'php',
      'typescript',
      'csharp',
      'go',
      'rust',
    ]);
  });

  it('provides valid Judge0 IDs and starter code for all 10 languages', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(lang.judge0LanguageId).toBeGreaterThan(0);
      expect(lang.starterCode.trim().length).toBeGreaterThan(0);
      expect(lang.samples.length).toBeGreaterThan(0);
    }
  });

  it('returns undefined for unsupported languages', () => {
    expect(getLanguageConfig('ruby')).toBeUndefined();
    expect(getLanguageConfig('sql')).toBeUndefined();
  });

  it('validates execute requests with Zod', () => {
    const valid = ExecuteRequestSchema.safeParse({
      language: 'python',
      sourceCode: 'print("Hi")',
      stdin: 'test',
    });
    expect(valid.success).toBe(true);

    const empty = ExecuteRequestSchema.safeParse({
      language: 'python',
      sourceCode: '',
    });
    expect(empty.success).toBe(false);
  });
});
