import {
  CodingProblem,
  ComparisonMode,
  LanguageId,
  ProblemFunctionSpec,
} from '@codeorbit/shared';

/**
 * Normalizes actual and expected outputs according to the problem's configured
 * comparison policy without masking genuine formatting/case errors.
 */
export function compareOutputs(params: {
  actual: string;
  expected: string;
  mode: ComparisonMode;
  numericTolerance?: number;
}): boolean {
  const { actual, expected, mode, numericTolerance = 1e-6 } = params;

  if (mode === 'EXACT') {
    return actual === expected;
  }

  if (mode === 'NUMERIC_TOLERANCE') {
    const aNum = Number(actual.trim());
    const eNum = Number(expected.trim());
    if (Number.isFinite(aNum) && Number.isFinite(eNum)) {
      return Math.abs(aNum - eNum) <= numericTolerance;
    }
    return actual.trim() === expected.trim();
  }

  // TRIM_TRAILING: normalize CRLF -> LF, trim trailing whitespace per line and trailing blank lines
  const norm = (s: string) =>
    s
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trimEnd();

  return norm(actual) === norm(expected);
}

/**
 * Builds executable source code and stdin for Judge0 based on the problem's
 * explicit execution contract (`STDIN_STDOUT` vs `FUNCTION`).
 *
 * For `FUNCTION` mode, arguments are passed safely via stdin as JSON and parsed
 * in the harness—never interpolated into source code strings.
 */
export function prepareExecutionPayload(params: {
  problem: Pick<CodingProblem, 'executionMode' | 'functionSpec' | 'supportedLanguages'>;
  language: LanguageId;
  userCode: string;
  rawInput: string;
}): { sourceCode: string; stdin: string } {
  const { problem, language, userCode, rawInput } = params;

  if (!problem.supportedLanguages.includes(language)) {
    throw new Error(`Language "${language}" is not supported for this problem.`);
  }

  if (problem.executionMode === 'STDIN_STDOUT') {
    return { sourceCode: userCode, stdin: rawInput };
  }

  const spec: ProblemFunctionSpec | undefined = problem.functionSpec;
  if (!spec) {
    throw new Error('Problem is missing function execution specification.');
  }

  if (language === 'python') {
    const harness = [
      'import json, sys',
      '',
      userCode,
      '',
      'if __name__ == "__main__":',
      '    _raw = sys.stdin.read().strip()',
      '    _args = json.loads(_raw) if _raw else []',
      `    _res = ${spec.functionName}(*_args)`,
      '    if isinstance(_res, (list, dict, bool)):',
      '        print(json.dumps(_res))',
      '    else:',
      '        print(_res)',
    ].join('\n');
    return { sourceCode: harness, stdin: rawInput };
  }

  if (language === 'javascript') {
    const harness = [
      'const fs = require("fs");',
      '',
      userCode,
      '',
      '(function () {',
      '  const raw = fs.readFileSync(0, "utf8").trim();',
      '  const args = raw ? JSON.parse(raw) : [];',
      `  const res = ${spec.functionName}(...args);`,
      '  if (typeof res === "object" || typeof res === "boolean") {',
      '    console.log(JSON.stringify(res));',
      '  } else {',
      '    console.log(String(res));',
      '  }',
      '})();',
    ].join('\n');
    return { sourceCode: harness, stdin: rawInput };
  }

  throw new Error(
    `Function-mode harness is not available for language "${language}".`
  );
}
