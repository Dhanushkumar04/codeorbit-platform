import {
  CodingProblem,
  ExecuteResponse,
  LanguageId,
  NormalizedVerdict,
  SanitizedTestCaseResult,
} from '@codeorbit/shared';
import { executeWithJudge0 } from '@/lib/execution/judge0';
import { compareOutputs, prepareExecutionPayload } from './harness';

const MAX_TEST_CASES_PER_SUBMISSION = 10;
const JUDGE_CONCURRENCY_LIMIT = 3;

export interface JudgeResult {
  verdict: NormalizedVerdict;
  passedTestCount: number;
  totalTestCount: number;
  executionTimeMs: number | null;
  memoryKb: number | null;
  testResults: SanitizedTestCaseResult[];
}

export function mapExecutionToVerdict(
  exec: ExecuteResponse,
  outputMatched: boolean
): NormalizedVerdict {
  if (exec.status === 'COMPILATION_ERROR') return 'COMPILATION_ERROR';
  if (exec.status === 'TIMEOUT') return 'TIME_LIMIT_EXCEEDED';
  if (exec.status === 'RESOURCE_LIMIT_EXCEEDED') return 'MEMORY_LIMIT_EXCEEDED';
  if (exec.status === 'RUNTIME_ERROR') return 'RUNTIME_ERROR';
  if (exec.status === 'INTERNAL_ERROR' || exec.status === 'CANCELLED') {
    return 'INTERNAL_ERROR';
  }
  return outputMatched ? 'ACCEPTED' : 'WRONG_ANSWER';
}

function truncatePreview(value: string, maxLen = 200): string {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, maxLen)}…`;
}

/**
 * Evaluates user-submitted code against a problem's visible & hidden test cases
 * using the existing server-side Judge0 integration with bounded concurrency.
 *
 * Hidden test inputs and expected outputs are NEVER included in the returned
 * `SanitizedTestCaseResult[]`.
 */
export async function evaluateSubmission(params: {
  problem: CodingProblem;
  language: LanguageId;
  sourceCode: string;
  signal?: AbortSignal;
}): Promise<JudgeResult> {
  const { problem, language, sourceCode, signal } = params;
  const tests = problem.testCases
    .slice()
    .sort((a, b) => a.order - b.order)
    .slice(0, MAX_TEST_CASES_PER_SUBMISSION);

  if (tests.length === 0) {
    return {
      verdict: 'INTERNAL_ERROR',
      passedTestCount: 0,
      totalTestCount: 0,
      executionTimeMs: null,
      memoryKb: null,
      testResults: [],
    };
  }

  const results: SanitizedTestCaseResult[] = new Array(tests.length);
  let compilationErrorText: string | null = null;
  let overallVerdict: NormalizedVerdict = 'ACCEPTED';
  let maxTimeMs: number | null = null;
  let maxMemoryKb: number | null = null;

  const evaluateSingle = async (idx: number) => {
    const tc = tests[idx];
    const payload = prepareExecutionPayload({
      problem,
      language,
      userCode: sourceCode,
      rawInput: tc.input,
    });

    const exec = await executeWithJudge0(
      {
        language,
        sourceCode: payload.sourceCode,
        stdin: payload.stdin,
      },
      signal
    );

    if (exec.executionTimeMs !== null) {
      maxTimeMs =
        maxTimeMs === null
          ? exec.executionTimeMs
          : Math.max(maxTimeMs, exec.executionTimeMs);
    }
    if (exec.memoryKb !== null) {
      maxMemoryKb =
        maxMemoryKb === null
          ? exec.memoryKb
          : Math.max(maxMemoryKb, exec.memoryKb);
    }

    const matched =
      exec.status === 'COMPLETED' &&
      compareOutputs({
        actual: exec.stdout,
        expected: tc.expectedOutput,
        mode: tc.comparisonMode,
        numericTolerance: tc.numericTolerance,
      });

    const tcVerdict = mapExecutionToVerdict(exec, matched);

    if (tcVerdict === 'COMPILATION_ERROR') {
      compilationErrorText =
        exec.compileOutput || exec.stderr || 'Compilation failed';
    }

    if (overallVerdict === 'ACCEPTED' && tcVerdict !== 'ACCEPTED') {
      overallVerdict = tcVerdict;
    }

    const sanitized: SanitizedTestCaseResult = {
      testCaseId: tc.id,
      order: tc.order,
      isHidden: tc.isHidden,
      passed: tcVerdict === 'ACCEPTED',
      statusLabel: tcVerdict,
      executionTimeMs: exec.executionTimeMs,
      memoryKb: exec.memoryKb,
    };

    if (!tc.isHidden) {
      sanitized.inputPreview = truncatePreview(tc.input.trim());
      sanitized.expectedPreview = truncatePreview(tc.expectedOutput.trim());
      sanitized.actualPreview = truncatePreview(exec.stdout.trim());
      if (tcVerdict === 'COMPILATION_ERROR') {
        sanitized.errorMessage = truncatePreview(
          exec.compileOutput || exec.stderr || 'Compilation error',
          400
        );
      } else if (tcVerdict === 'RUNTIME_ERROR' && exec.stderr) {
        sanitized.errorMessage = truncatePreview(exec.stderr, 300);
      }
    } else if (tcVerdict !== 'ACCEPTED') {
      sanitized.errorMessage =
        tcVerdict === 'WRONG_ANSWER'
          ? 'Output did not match hidden test case.'
          : `Hidden test failed with ${tcVerdict}.`;
    }

    results[idx] = sanitized;
  };

  // Run first test case first so compilation errors fail fast without wasting Judge0 quota
  await evaluateSingle(0);

  if (compilationErrorText !== null) {
    for (let i = 1; i < tests.length; i += 1) {
      const tc = tests[i];
      results[i] = {
        testCaseId: tc.id,
        order: tc.order,
        isHidden: tc.isHidden,
        passed: false,
        statusLabel: 'COMPILATION_ERROR',
        executionTimeMs: null,
        memoryKb: null,
        errorMessage: tc.isHidden
          ? 'Skipped due to compilation error.'
          : truncatePreview(compilationErrorText, 300),
      };
    }
  } else {
    // Bounded concurrency for remaining test cases
    let cursor = 1;
    const workers = Array.from(
      { length: Math.min(JUDGE_CONCURRENCY_LIMIT, Math.max(0, tests.length - 1)) },
      async () => {
        while (cursor < tests.length) {
          const nextIdx = cursor;
          cursor += 1;
          await evaluateSingle(nextIdx);
        }
      }
    );
    await Promise.all(workers);
  }

  const passedTestCount = results.filter((r) => r?.passed).length;

  return {
    verdict: overallVerdict,
    passedTestCount,
    totalTestCount: tests.length,
    executionTimeMs: maxTimeMs,
    memoryKb: maxMemoryKb,
    testResults: results,
  };
}
