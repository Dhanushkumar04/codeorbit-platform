import {
  CodingProblem,
  ComparisonMode,
  ExecutionContractMode,
  LanguageId,
  ProblemDifficulty,
  ProblemExample,
  ProblemFunctionSpec,
  ProblemTestCase,
  ProblemTopic,
} from '@codeorbit/shared';

const CREATED_AT = '2026-12-02T00:00:00.000Z';

export const STDIN_ALL_10_LANGUAGES: LanguageId[] = [
  'python',
  'c',
  'cpp',
  'java',
  'javascript',
  'typescript',
  'go',
  'rust',
  'csharp',
  'php',
];

export const FUNCTION_LANGUAGES: LanguageId[] = ['python', 'javascript'];

export function buildStdinStarterCode(
  languages: LanguageId[] = STDIN_ALL_10_LANGUAGES
): Partial<Record<LanguageId, string>> {
  const templates: Record<LanguageId, string> = {
    python: `import sys\n\ndef solve():\n    data = sys.stdin.read().strip().split()\n    if not data:\n        return\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()\n`,
    c: `#include <stdio.h>\n\nint main(void) {\n    // Read input from stdin and print output to stdout\n    return 0;\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
    java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
    javascript: `const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n// Write your solution here\n`,
    typescript: `import * as fs from "fs";\nconst input: string[] = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n// Write your solution here\n`,
    go: `package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\tin := bufio.NewReader(os.Stdin)\n\t_ = in\n\t_ = fmt.Println\n}\n`,
    rust: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    // Write your solution here\n}\n`,
    csharp: `using System;\n\npublic class Program {\n    public static void Main() {\n        string input = Console.In.ReadToEnd().Trim();\n        // Write your solution here\n    }\n}\n`,
    php: `<?php\n$input = trim(stream_get_contents(STDIN));\n// Write your solution here\n`,
  };

  const result: Partial<Record<LanguageId, string>> = {};
  for (const lang of languages) {
    result[lang] = templates[lang];
  }
  return result;
}

export function buildFunctionStarterCode(
  fnName: string,
  params: string[]
): Partial<Record<LanguageId, string>> {
  const paramList = params.join(', ');
  return {
    python: `def ${fnName}(${paramList}):\n    # Write your solution here\n    pass\n`,
    javascript: `function ${fnName}(${paramList}) {\n  // Write your solution here\n}\n`,
  };
}

export interface CompactProblemSpec {
  number: number;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topics: ProblemTopic[];
  estimatedMinutes: number;
  executionMode: ExecutionContractMode;
  functionSpec?: ProblemFunctionSpec;
  paramNames?: string[];
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  editorialAccess?: 'FREE' | 'PRO';
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation: string }>;
  tests: Array<{ input: string; expected: string; hidden?: boolean }>;
  comparisonMode?: ComparisonMode;
  hints: [string, string, string];
  editorial: string;
  relatedSlugs?: string[];
  relatedCourseSlug?: string;
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
  customStarterCode?: Partial<Record<LanguageId, string>>;
}

export function createProblem(spec: CompactProblemSpec): CodingProblem {
  const id = `prob-${String(spec.number).padStart(3, '0')}`;
  const isFn = spec.executionMode === 'FUNCTION';
  const supportedLanguages = isFn ? FUNCTION_LANGUAGES : STDIN_ALL_10_LANGUAGES;
  const starterCode = spec.customStarterCode
    ? spec.customStarterCode
    : isFn && spec.functionSpec
    ? buildFunctionStarterCode(
        spec.functionSpec.functionName,
        spec.paramNames ?? ['nums']
      )
    : buildStdinStarterCode(supportedLanguages);

  const examples: ProblemExample[] = spec.examples.map((ex, idx) => ({
    id: `${id}-ex-${idx + 1}`,
    input: ex.input,
    output: ex.output,
    explanation: ex.explanation,
  }));

  const testCases: ProblemTestCase[] = spec.tests.map((t, idx) => ({
    id: `${id}-tc-${idx + 1}`,
    input: t.input,
    expectedOutput: t.expected,
    isHidden: t.hidden ?? idx >= 2,
    comparisonMode: spec.comparisonMode ?? 'TRIM_TRAILING',
    order: idx + 1,
  }));

  return {
    id,
    number: spec.number,
    slug: spec.slug,
    title: spec.title,
    statement: spec.statement,
    inputFormat: spec.inputFormat,
    outputFormat: spec.outputFormat,
    constraints: spec.constraints,
    examples,
    difficulty: spec.difficulty,
    topics: spec.topics,
    estimatedMinutes: spec.estimatedMinutes,
    executionMode: spec.executionMode,
    functionSpec: spec.functionSpec,
    supportedLanguages,
    starterCode,
    accessLevel: spec.accessLevel,
    hints: spec.hints,
    editorial: spec.editorial,
    editorialAccess:
      spec.editorialAccess ?? (spec.accessLevel === 'PRO' ? 'PRO' : 'FREE'),
    testCases,
    relatedSlugs: spec.relatedSlugs ?? [],
    relatedCourseSlug: spec.relatedCourseSlug,
    relatedTutorialHref: spec.relatedTutorialHref,
    relatedReferenceHref: spec.relatedReferenceHref,
    createdAt: CREATED_AT,
  };
}
