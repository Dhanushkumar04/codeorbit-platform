import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  ALL_PROBLEMS,
  getRawProblemBySlug,
  queryProblems,
  sanitizeProblemDetail,
} from '@/lib/practice/problems';
import { compareOutputs, prepareExecutionPayload } from '@/lib/practice/harness';
import { evaluateSubmission } from '@/lib/practice/judge';
import {
  addBookmarkForOwner,
  clearPracticeDataForTests,
  getBookmarksForOwner,
  getPracticeProgressForOwner,
  getSubmissionByIdForOwner,
  listSubmissionsForOwner,
  removeBookmarkForOwner,
} from '@/lib/practice/practiceStore';
import * as judge0 from '@/lib/execution/judge0';
import { GET as getProblemApi } from '@/app/api/practice/problems/[slug]/route';
import { POST as submitApi } from '@/app/api/practice/submit/route';
import { GET as getSubmissionApi } from '@/app/api/practice/submissions/[id]/route';

describe('Phase 11 — Coding Challenges, Judging Engine & Security', () => {
  beforeEach(() => {
    clearPracticeDataForTests();
    vi.restoreAllMocks();
    delete process.env.CODEORBIT_PRO_DEMO_MODE;
  });

  describe('100-Problem Catalog & Filtering', () => {
    it('contains 100 unique problems (40 Easy, 40 Medium, 20 Hard) with 5+ tests each', () => {
      expect(ALL_PROBLEMS.length).toBe(100);
      expect(ALL_PROBLEMS.filter((p) => p.difficulty === 'Easy').length).toBe(40);
      expect(ALL_PROBLEMS.filter((p) => p.difficulty === 'Medium').length).toBe(40);
      expect(ALL_PROBLEMS.filter((p) => p.difficulty === 'Hard').length).toBe(20);

      const ids = new Set(ALL_PROBLEMS.map((p) => p.id));
      const slugs = new Set(ALL_PROBLEMS.map((p) => p.slug));
      expect(ids.size).toBe(100);
      expect(slugs.size).toBe(100);

      for (const p of ALL_PROBLEMS) {
        expect(p.testCases.length).toBeGreaterThanOrEqual(5);
        expect(p.examples.length).toBeGreaterThanOrEqual(2);
        expect(p.hints.length).toBe(3);
      }
    });

    it('filters by search, difficulty, topic, language, and execution mode', () => {
      const arraysEasy = queryProblems({
        q: 'Array',
        difficulty: 'Easy',
        topic: 'Arrays',
      });
      expect(arraysEasy.length).toBeGreaterThanOrEqual(3);
      expect(arraysEasy.every((p) => p.difficulty === 'Easy')).toBe(true);

      const fnProblems = queryProblems({ mode: 'FUNCTION', language: 'python' });
      expect(fnProblems.length).toBeGreaterThan(0);
      expect(fnProblems.every((p) => p.executionMode === 'FUNCTION')).toBe(true);
    });
  });

  describe('Execution Contracts & Output Comparison', () => {
    it('builds safe FUNCTION harnesses and rejects unsupported languages', () => {
      const twoSum = getRawProblemBySlug('two-sum-unsorted')!;
      const py = prepareExecutionPayload({
        problem: twoSum,
        language: 'python',
        userCode: 'def twoSum(nums, target):\n    return [0, 1]',
        rawInput: '[[2, 7], 9]',
      });
      expect(py.sourceCode).toContain('json.loads');
      expect(py.stdin).toBe('[[2, 7], 9]');

      expect(() =>
        prepareExecutionPayload({
          problem: twoSum,
          language: 'rust',
          userCode: 'fn main() {}',
          rawInput: '[[2, 7], 9]',
        })
      ).toThrow();
    });

    it('normalizes trailing whitespace without masking case or wrong values', () => {
      expect(
        compareOutputs({
          actual: '10  \r\n',
          expected: '10',
          mode: 'TRIM_TRAILING',
        })
      ).toBe(true);
      expect(
        compareOutputs({
          actual: 'even',
          expected: 'Even',
          mode: 'TRIM_TRAILING',
        })
      ).toBe(false);
      expect(
        compareOutputs({
          actual: '2.5000001',
          expected: '2.5',
          mode: 'NUMERIC_TOLERANCE',
        })
      ).toBe(true);
    });
  });

  describe('Automated Judging & Hidden Test Security', () => {
    it('evaluates ACCEPTED and hides hidden test inputs/expected outputs', async () => {
      const problem = getRawProblemBySlug('sum-of-two-integers')!;
      vi.spyOn(judge0, 'executeWithJudge0').mockImplementation(async (req) => {
        const [a, b] = req.stdin.trim().split(/\s+/).map(Number);
        return {
          executionId: 'mock-1',
          language: req.language,
          status: 'COMPLETED',
          statusDescription: 'Accepted',
          stdout: `${a + b}\n`,
          stderr: '',
          compileOutput: '',
          exitCode: 0,
          executionTimeMs: 12,
          memoryKb: 1024,
          errorType: 'NONE',
          truncated: false,
        };
      });

      const judged = await evaluateSubmission({
        problem,
        language: 'python',
        sourceCode: 'a, b = map(int, input().split())\nprint(a + b)',
      });

      expect(judged.verdict).toBe('ACCEPTED');
      expect(judged.passedTestCount).toBe(5);
      expect(judged.totalTestCount).toBe(5);

      const hiddenCases = judged.testResults.filter((t) => t.isHidden);
      expect(hiddenCases.length).toBe(3);
      for (const h of hiddenCases) {
        expect(h.inputPreview).toBeUndefined();
        expect(h.expectedPreview).toBeUndefined();
        expect(h.actualPreview).toBeUndefined();
      }
    });

    it('returns WRONG_ANSWER without leaking hidden expected output, and fails fast on COMPILATION_ERROR', async () => {
      const problem = getRawProblemBySlug('sum-of-two-integers')!;
      vi.spyOn(judge0, 'executeWithJudge0').mockResolvedValue({
        executionId: 'mock-wa',
        language: 'python',
        status: 'COMPLETED',
        statusDescription: 'Accepted',
        stdout: '999\n',
        stderr: '',
        compileOutput: '',
        exitCode: 0,
        executionTimeMs: 10,
        memoryKb: 512,
        errorType: 'NONE',
        truncated: false,
      });

      const wa = await evaluateSubmission({
        problem,
        language: 'python',
        sourceCode: 'print(999)',
      });
      expect(wa.verdict).toBe('WRONG_ANSWER');
      expect(wa.passedTestCount).toBe(0);
      const hiddenFailure = wa.testResults.find((t) => t.isHidden)!;
      expect(hiddenFailure.expectedPreview).toBeUndefined();
      expect(hiddenFailure.errorMessage).not.toContain('2000000000');

      const compileSpy = vi
        .spyOn(judge0, 'executeWithJudge0')
        .mockResolvedValue({
          executionId: 'mock-ce',
          language: 'cpp',
          status: 'COMPILATION_ERROR',
          statusDescription: 'Compilation Error',
          stdout: '',
          stderr: '',
          compileOutput: 'error: expected ;',
          exitCode: 1,
          executionTimeMs: null,
          memoryKb: null,
          errorType: 'COMPILATION',
          truncated: false,
        });

      const ce = await evaluateSubmission({
        problem,
        language: 'cpp',
        sourceCode: 'broken code',
      });
      expect(ce.verdict).toBe('COMPILATION_ERROR');
      expect(compileSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Submissions, Bookmarks, Progress & Owner Isolation', () => {
    it('persists submissions, enforces owner isolation, and calculates acceptance rate', async () => {
      vi.spyOn(judge0, 'executeWithJudge0').mockResolvedValue({
        executionId: 'mock-ok',
        language: 'python',
        status: 'COMPLETED',
        statusDescription: 'Accepted',
        stdout: 'Even\n',
        stderr: '',
        compileOutput: '',
        exitCode: 0,
        executionTimeMs: 8,
        memoryKb: 512,
        errorType: 'NONE',
        truncated: false,
      });

      const req = new NextRequest('http://localhost/api/practice/submit', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-owner-token': 'owner-alpha-123456',
        },
        body: JSON.stringify({
          problemSlug: 'even-or-odd-parity',
          language: 'python',
          sourceCode: 'print("Even")',
        }),
      });
      const res = await submitApi(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.submission.verdict).toBe('WRONG_ANSWER');

      expect(listSubmissionsForOwner('owner-alpha-123456').length).toBe(1);
      expect(listSubmissionsForOwner('owner-beta-999999').length).toBe(0);
      expect(
        getSubmissionByIdForOwner('owner-beta-999999', data.submission.id)
      ).toBeNull();

      const otherRes = await getSubmissionApi(
        new NextRequest(
          `http://localhost/api/practice/submissions/${data.submission.id}`,
          { headers: { 'x-owner-token': 'owner-beta-999999' } }
        ),
        { params: Promise.resolve({ id: data.submission.id }) }
      );
      expect(otherRes.status).toBe(404);

      const progress = getPracticeProgressForOwner('owner-alpha-123456');
      expect(progress.attemptedCount).toBe(1);
      expect(progress.solvedCount).toBe(0);
      expect(progress.acceptanceRate).toBe(0);
    });

    it('handles bookmarks idempotently with owner isolation', () => {
      const owner = 'bm-owner-123456';
      addBookmarkForOwner(owner, 'prob-001');
      addBookmarkForOwner(owner, 'prob-001');
      expect(getBookmarksForOwner(owner)).toEqual(['prob-001']);
      expect(getBookmarksForOwner('other-owner-999')).toEqual([]);

      removeBookmarkForOwner(owner, 'prob-001');
      expect(getBookmarksForOwner(owner)).toEqual([]);
    });
  });

  describe('PRO Entitlement Protection', () => {
    it('blocks locked PRO problems on API and strips starter/editorial', async () => {
      const locked = getRawProblemBySlug('selection-sort-array')!;
      const sanitized = sanitizeProblemDetail(locked);
      expect(sanitized.effectiveAccess).toBe('PRO_LOCKED');
      expect(sanitized.editorial).toBeNull();
      expect(Object.keys(sanitized.starterCode).length).toBe(0);

      const apiRes = await getProblemApi(
        new NextRequest('http://localhost/api/practice/problems/selection-sort-array'),
        { params: Promise.resolve({ slug: 'selection-sort-array' }) }
      );
      expect(apiRes.status).toBe(403);
    });
  });
});
