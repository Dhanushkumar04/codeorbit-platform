import { z } from 'zod';

export const MAX_VISUALIZER_SOURCE_BYTES = 25 * 1024;
export const MAX_TRACE_EVENTS = 250;

export const VisualizerLanguageSchema = z.enum(['python', 'javascript']);
export type VisualizerLanguage = z.infer<typeof VisualizerLanguageSchema>;

export const TraceEventTypeSchema = z.enum([
  'line',
  'scope_enter',
  'scope_exit',
  'variable_change',
  'function_call',
  'function_return',
  'loop_iteration',
  'exception',
  'program_end',
]);
export type TraceEventType = z.infer<typeof TraceEventTypeSchema>;

export const TraceVariableSchema = z.object({
  name: z.string(),
  value: z.string(),
  type: z.string(),
  scope: z.string(),
  changed: z.boolean().optional(),
});
export type TraceVariable = z.infer<typeof TraceVariableSchema>;

export const StackFrameSchema = z.object({
  functionName: z.string(),
  line: z.number(),
  depth: z.number(),
  parentFunction: z.string().nullable(),
  args: z.record(z.string(), z.string()),
});
export type StackFrame = z.infer<typeof StackFrameSchema>;

export const TraceEventSchema = z.object({
  index: z.number(),
  line: z.number(),
  eventType: TraceEventTypeSchema,
  scope: z.string(),
  variables: z.array(TraceVariableSchema),
  callStack: z.array(StackFrameSchema),
  output: z.string(),
  returnValue: z.string().optional(),
  error: z.string().optional(),
  explanation: z.string().optional(),
});
export type TraceEvent = z.infer<typeof TraceEventSchema>;

export const VisualizeRequestSchema = z.object({
  language: VisualizerLanguageSchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(MAX_VISUALIZER_SOURCE_BYTES, 'Source code exceeds 25KB visualizer limit'),
  stdin: z.string().max(10_240).optional().default(''),
});
export type VisualizeRequest = z.infer<typeof VisualizeRequestSchema>;

export const VisualizeResponseSchema = z.object({
  language: VisualizerLanguageSchema,
  status: z.enum(['COMPLETED', 'RUNTIME_ERROR', 'SYNTAX_ERROR', 'TIMEOUT', 'INTERNAL_ERROR']),
  events: z.array(TraceEventSchema),
  totalEvents: z.number(),
  truncated: z.boolean(),
  stdout: z.string(),
  stderr: z.string(),
  executionTimeMs: z.number().nullable(),
});
export type VisualizeResponse = z.infer<typeof VisualizeResponseSchema>;

export interface VisualizerExample {
  id: string;
  title: string;
  code: string;
}

export const VISUALIZER_EXAMPLES: Record<VisualizerLanguage, VisualizerExample[]> = {
  python: [
    {
      id: 'py-hello',
      title: '1. Hello World',
      code: `# Step through a simple print statement\nmessage = "Hello, CodeOrbit!"\nprint(message)\n`,
    },
    {
      id: 'py-vars',
      title: '2. Variable Assignment',
      code: `# Watch variables get created and updated\nx = 10\ny = 25\ntotal = x + y\nx = total * 2\nprint("x:", x, "total:", total)\n`,
    },
    {
      id: 'py-ifelse',
      title: '3. If/Else Conditions',
      code: `# Observe conditional branching\nscore = 84\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelse:\n    grade = "C"\nprint("Grade:", grade)\n`,
    },
    {
      id: 'py-for',
      title: '4. For Loop',
      code: `# Track loop variable i and running total\ntotal = 0\nfor i in range(1, 5):\n    total += i\n    print("Step", i, "-> total:", total)\n`,
    },
    {
      id: 'py-while',
      title: '5. While Loop',
      code: `# Countdown using a while loop\ncount = 3\nwhile count > 0:\n    print("T-minus", count)\n    count -= 1\nprint("Liftoff!")\n`,
    },
    {
      id: 'py-func',
      title: '6. Function Calls',
      code: `# Watch stack frames push and pop\ndef add(a, b):\n    result = a + b\n    return result\n\nsum_val = add(7, 5)\nprint("Result:", sum_val)\n`,
    },
    {
      id: 'py-recursion',
      title: '7. Recursion (Factorial)',
      code: `# Inspect recursive call stack depth\ndef factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n\nans = factorial(4)\nprint("4! =", ans)\n`,
    },
    {
      id: 'py-arrays',
      title: '8. Arrays / Lists',
      code: `# Watch list mutation step-by-step\nnums = [2, 4, 6]\nnums.append(8)\ndoubled = [n * 2 for n in nums]\nprint("Doubled:", doubled)\n`,
    },
    {
      id: 'py-nested',
      title: '9. Nested Loops',
      code: `# Outer and inner loop iterations\npairs = []\nfor i in range(1, 3):\n    for j in range(1, 3):\n        pairs.append((i, j))\nprint("Pairs:", pairs)\n`,
    },
    {
      id: 'py-exception',
      title: '10. Exception Handling',
      code: `# Observe try/except control flow\ntry:\n    x = 10 / 2\n    y = 10 / 0\nexcept ZeroDivisionError as err:\n    print("Caught:", err)\n`,
    },
  ],
  javascript: [
    {
      id: 'js-hello',
      title: '1. Hello World',
      code: `// Step through a simple console.log\nconst message = "Hello, CodeOrbit!";\nconsole.log(message);\n`,
    },
    {
      id: 'js-vars',
      title: '2. Variable Assignment',
      code: `// Watch let/const declarations and updates\nlet x = 10;\nconst y = 25;\nconst total = x + y;\nx = total * 2;\nconsole.log("x:", x, "total:", total);\n`,
    },
    {
      id: 'js-ifelse',
      title: '3. If/Else Conditions',
      code: `// Observe conditional branching\nconst score = 84;\nlet grade = "C";\nif (score >= 90) {\n  grade = "A";\n} else if (score >= 80) {\n  grade = "B";\n}\nconsole.log("Grade:", grade);\n`,
    },
    {
      id: 'js-for',
      title: '4. For Loop',
      code: `// Track loop variable i and running total\nlet total = 0;\nfor (let i = 1; i <= 4; i++) {\n  total += i;\n  console.log("Step", i, "-> total:", total);\n}\n`,
    },
    {
      id: 'js-while',
      title: '5. While Loop',
      code: `// Countdown using a while loop\nlet count = 3;\nwhile (count > 0) {\n  console.log("T-minus", count);\n  count--;\n}\nconsole.log("Liftoff!");\n`,
    },
    {
      id: 'js-func',
      title: '6. Function Calls',
      code: `// Watch stack frames push and pop\nfunction add(a, b) {\n  const result = a + b;\n  return result;\n}\nconst sumVal = add(7, 5);\nconsole.log("Result:", sumVal);\n`,
    },
    {
      id: 'js-recursion',
      title: '7. Recursion (Factorial)',
      code: `// Inspect recursive call stack depth\nfunction factorial(n) {\n  if (n <= 1) {\n    return 1;\n  }\n  return n * factorial(n - 1);\n}\nconst ans = factorial(4);\nconsole.log("4! =", ans);\n`,
    },
    {
      id: 'js-arrays',
      title: '8. Arrays / Lists',
      code: `// Watch array mutation step-by-step\nconst nums = [2, 4, 6];\nnums.push(8);\nconst doubled = nums.map((n) => n * 2);\nconsole.log("Doubled:", doubled);\n`,
    },
    {
      id: 'js-nested',
      title: '9. Nested Loops',
      code: `// Outer and inner loop iterations\nconst pairs = [];\nfor (let i = 1; i <= 2; i++) {\n  for (let j = 1; j <= 2; j++) {\n    pairs.push([i, j]);\n  }\n}\nconsole.log("Pairs:", pairs);\n`,
    },
    {
      id: 'js-exception',
      title: '10. Exception Handling',
      code: `// Observe try/catch control flow\ntry {\n  const val = 42;\n  throw new Error("Demo error");\n} catch (err) {\n  console.log("Caught:", err.message);\n}\n`,
    },
  ],
};
