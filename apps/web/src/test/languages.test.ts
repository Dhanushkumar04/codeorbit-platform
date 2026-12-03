import { describe, expect, it } from 'vitest';
import {
  ExecuteRequestSchema,
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
} from '@codeorbit/shared';

describe('Language Registry & Validation Schemas', () => {
  it('registers all 5 initial languages', () => {
    const ids = SUPPORTED_LANGUAGES.map((l) => l.id);
    expect(ids).toEqual(['python', 'c', 'cpp', 'java', 'javascript']);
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
