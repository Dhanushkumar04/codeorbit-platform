import { CourseLesson } from '@codeorbit/shared';

const COURSE_ID = 'course-javascript-fundamentals';

export const JS_COURSE_LESSONS: CourseLesson[] = [
  // Module 1: JavaScript Foundations
  {
    id: 'js-l1',
    courseId: COURSE_ID,
    moduleId: 'mod-js-1',
    slug: 'js-execution-and-console',
    title: 'How JavaScript Runs and Using console.log',
    introduction:
      'JavaScript executes both in web browsers and in server runtimes like Node.js. In this preview lesson, you will write expressions, inspect output with console.log, and understand statement execution.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 10,
    accessLevel: 'PRO_PREVIEW',
    previewEnabled: true,
    order: 1,
    learningObjectives: [
      'Print values and formatted messages with console.log()',
      'Understand single-line (//) and multi-line (/* */) comments',
    ],
    sections: [
      {
        id: 'sec-js-1-1',
        heading: 'Running Statements and Logging Output',
        paragraphs: [
          'JavaScript statements execute sequentially. console.log() accepts one or more arguments and prints them separated by spaces.',
        ],
        syntax: 'console.log(arg1, arg2);',
        example: {
          id: 'ex-js-1-1',
          title: 'Console Output Basics',
          language: 'javascript',
          code: `// Log text and computed expressions\nconsole.log("CodeOrbit JavaScript");\nconsole.log("Sum:", 15 + 27);`,
          expectedOutput: 'CodeOrbit JavaScript\nSum: 42',
          executable: true,
        },
      },
    ],
    summary: [
      'console.log() writes diagnostic and program output.',
      'JavaScript runs in browsers and Node.js runtimes.',
    ],
    relatedTutorialHref: '/learn/javascript',
  },
  {
    id: 'js-l2',
    courseId: COURSE_ID,
    moduleId: 'mod-js-1',
    slug: 'let-const-and-primitives',
    title: 'Declaring Variables with let, const, and Primitives',
    introduction:
      'Modern JavaScript uses const for bindings that should not be reassigned and let for variables whose values change over time.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'PRO_PREVIEW',
    previewEnabled: true,
    order: 2,
    learningObjectives: [
      'Choose const by default and let when reassignment is required',
      'Identify string, number, boolean, undefined, and null primitives',
    ],
    sections: [
      {
        id: 'sec-js-2-1',
        heading: 'Block-Scoped Bindings',
        paragraphs: [
          'Unlike legacy var, both let and const are block-scoped, preventing accidental variable leaks outside if blocks or loops.',
        ],
        example: {
          id: 'ex-js-2-1',
          title: 'let, const, and typeof',
          language: 'javascript',
          code: `const platform = "CodeOrbit";\nlet completed = 1;\ncompleted += 1;\n\nconsole.log(platform, typeof platform);\nconsole.log("Completed:", completed, typeof completed);\nconsole.log("Active:", true, typeof true);`,
          expectedOutput:
            'CodeOrbit string\nCompleted: 2 number\nActive: true boolean',
          executable: true,
        },
      },
      {
        id: 'sec-js-2-2',
        heading: 'Avoid Legacy var',
        paragraphs: [
          'var is function-scoped and hoisted with undefined, which often causes subtle bugs in loops.',
        ],
        commonMistake:
          'Attempting to reassign a const variable throws a TypeError at runtime.',
      },
    ],
    summary: [
      'Default to const; use let only when reassignment is needed.',
      'typeof inspects the primitive type of a value.',
    ],
  },
  {
    id: 'js-l3',
    courseId: COURSE_ID,
    moduleId: 'mod-js-1',
    slug: 'operators-and-expressions',
    title: 'Arithmetic, Comparison, and Strict Equality (===)',
    introduction:
      'JavaScript provides both loose (==) and strict (===) equality. Always prefer === to avoid unexpected type coercion.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 3,
    learningObjectives: [
      'Use strict equality (=== and !==) reliably',
      'Apply logical operators (&&, ||, ??) safely',
    ],
    sections: [
      {
        id: 'sec-js-3-1',
        heading: 'Strict Equality vs Coercion',
        paragraphs: [
          '=== checks both value and type without implicit conversion, whereas == coerces operands across types.',
        ],
        example: {
          id: 'ex-js-3-1',
          title: 'Strict Equality and Nullish Coalescing',
          language: 'javascript',
          code: `console.log(5 === "5");\nconsole.log(5 === 5);\nconst input = 0;\nconsole.log("With ??:", input ?? 10);`,
          expectedOutput: 'false\ntrue\nWith ??: 0',
          executable: true,
        },
      },
    ],
    summary: [
      'Prefer === and !== over == and !=.',
      'Nullish coalescing (??) falls back only on null or undefined.',
    ],
  },
  {
    id: 'js-l4',
    courseId: COURSE_ID,
    moduleId: 'mod-js-1',
    slug: 'strings-and-template-literals',
    title: 'String Methods and Template Literals',
    introduction:
      'Template literals use backticks (`) to support embedded expressions and multi-line strings cleanly.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 11,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 4,
    learningObjectives: [
      'Interpolate variables and expressions with `${...}`',
      'Use trim(), includes(), slice(), and split()',
    ],
    sections: [
      {
        id: 'sec-js-4-1',
        heading: 'Template Literals',
        paragraphs: [
          'Template literals eliminate awkward + string concatenation.',
        ],
        example: {
          id: 'ex-js-4-1',
          title: 'Formatting with Template Literals',
          language: 'javascript',
          code: `const topic = "  JavaScript  ".trim();\nconst lessons = 16;\nconsole.log(\`\${topic} has \${lessons} lessons.\`);`,
          expectedOutput: 'JavaScript has 16 lessons.',
          executable: true,
        },
      },
    ],
    summary: [
      'Backtick template literals support `${expression}` interpolation.',
      'String methods return new strings without mutating the original.',
    ],
  },

  // Module 2: Control Flow and Functions
  {
    id: 'js-l5',
    courseId: COURSE_ID,
    moduleId: 'mod-js-2',
    slug: 'conditionals-and-switch',
    title: 'Conditional Branching with if/else and switch',
    introduction:
      'Use if/else chains for range checks and switch statements for matching discrete constant cases.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 5,
    learningObjectives: [
      'Structure if / else if / else statements',
      'Use break in switch cases to prevent fallthrough',
    ],
    sections: [
      {
        id: 'sec-js-5-1',
        heading: 'Branching Patterns',
        paragraphs: [
          'Remember to include break at the end of each switch case unless intentional fallthrough is desired.',
        ],
        example: {
          id: 'ex-js-5-1',
          title: 'Role Access Check',
          language: 'javascript',
          code: `const tier = "PRO";\nswitch (tier) {\n  case "FREE":\n    console.log("Preview access");\n    break;\n  case "PRO":\n    console.log("Full course access");\n    break;\n  default:\n    console.log("Guest");\n}`,
          expectedOutput: 'Full course access',
          executable: true,
        },
      },
    ],
    summary: [
      'if/else handles arbitrary boolean conditions.',
      'switch compares a value with strict equality (===).',
    ],
  },
  {
    id: 'js-l6',
    courseId: COURSE_ID,
    moduleId: 'mod-js-2',
    slug: 'loops-and-iteration',
    title: 'for, while, and for...of Loops in JavaScript',
    introduction:
      'JavaScript supports classic C-style for loops, condition-based while loops, and readable for...of loops over iterables.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 6,
    learningObjectives: [
      'Iterate arrays cleanly with for...of',
      'Use classic for loops when an index counter is needed',
    ],
    sections: [
      {
        id: 'sec-js-6-1',
        heading: 'Iterating with for...of',
        paragraphs: [
          'for...of visits every element of an array or string without manual index bookkeeping.',
        ],
        example: {
          id: 'ex-js-6-1',
          title: 'Summing Array Values',
          language: 'javascript',
          code: `const prices = [12, 18, 25];\nlet total = 0;\nfor (const price of prices) {\n  total += price;\n}\nconsole.log("Total:", total);`,
          expectedOutput: 'Total: 55',
          executable: true,
        },
      },
    ],
    summary: [
      'Use for...of for clean iteration over arrays and strings.',
      'Avoid modifying an array’s length while iterating over it by index.',
    ],
  },
  {
    id: 'js-l7',
    courseId: COURSE_ID,
    moduleId: 'mod-js-2',
    slug: 'function-declarations-and-arrows',
    title: 'Function Declarations, Expressions, and Arrow Functions',
    introduction:
      'Functions are first-class values in JavaScript, meaning they can be stored in variables, passed as arguments, and returned from other functions.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 7,
    learningObjectives: [
      'Write function declarations and concise arrow functions',
      'Use default parameter values cleanly',
    ],
    sections: [
      {
        id: 'sec-js-7-1',
        heading: 'Arrow Function Syntax',
        paragraphs: [
          'Arrow functions offer a compact syntax for callbacks and pure transformations.',
        ],
        example: {
          id: 'ex-js-7-1',
          title: 'Arrow Functions and Defaults',
          language: 'javascript',
          code: `const multiply = (a, b = 2) => a * b;\nconsole.log(multiply(6));\nconsole.log(multiply(6, 4));`,
          expectedOutput: '12\n24',
          executable: true,
        },
      },
    ],
    summary: [
      'Arrow functions provide concise syntax and lexical `this`.',
      'Default parameters supply fallback values when arguments are undefined.',
    ],
  },
  {
    id: 'js-l8',
    courseId: COURSE_ID,
    moduleId: 'mod-js-2',
    slug: 'closures-and-lexical-scope',
    title: 'Understanding Scope Chains and Closures',
    introduction:
      'A closure is formed when an inner function remembers variables from its enclosing lexical scope even after the outer function has returned.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 15,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 8,
    learningObjectives: [
      'Explain how lexical scoping works in nested functions',
      'Create encapsulated state with factory functions and closures',
    ],
    sections: [
      {
        id: 'sec-js-8-1',
        heading: 'Encapsulating State with Closures',
        paragraphs: [
          'Closures let you build private counters, memoized helpers, and configured callbacks without exposing mutable state globally.',
        ],
        example: {
          id: 'ex-js-8-1',
          title: 'Counter Factory Closure',
          language: 'javascript',
          code: `function createCounter(start = 0) {\n  let count = start;\n  return () => {\n    count += 1;\n    return count;\n  };\n}\n\nconst next = createCounter(10);\nconsole.log(next());\nconsole.log(next());`,
          expectedOutput: '11\n12',
          executable: true,
        },
      },
    ],
    summary: [
      'Inner functions retain access to outer lexical variables.',
      'Closures enable private state without classes.',
    ],
  },

  // Module 3: Arrays, Objects, and Destructuring
  {
    id: 'js-l9',
    courseId: COURSE_ID,
    moduleId: 'mod-js-3',
    slug: 'arrays-and-higher-order-methods',
    title: 'map, filter, reduce, and Array Transformations',
    introduction:
      'Modern JavaScript favors declarative array pipelines using map(), filter(), and reduce() instead of manual index loops.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 15,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 9,
    learningObjectives: [
      'Transform elements with map() without mutating the source array',
      'Select matching items with filter() and aggregate with reduce()',
    ],
    sections: [
      {
        id: 'sec-js-9-1',
        heading: 'Declarative Data Pipelines',
        paragraphs: [
          'Chaining filter() and map() expresses intent clearly and avoids off-by-one indexing mistakes.',
        ],
        example: {
          id: 'ex-js-9-1',
          title: 'Filtering and Summarizing Scores',
          language: 'javascript',
          code: `const scores = [62, 85, 91, 74, 98];\nconst passing = scores.filter((s) => s >= 75);\nconst total = passing.reduce((acc, s) => acc + s, 0);\n\nconsole.log("Passing:", passing);\nconsole.log("Total:", total);`,
          expectedOutput: 'Passing: [ 85, 91, 98 ]\nTotal: 274',
          executable: true,
        },
      },
    ],
    summary: [
      'map() transforms each item; filter() keeps items matching a predicate.',
      'reduce() folds an array into a single summary value.',
    ],
  },
  {
    id: 'js-l10',
    courseId: COURSE_ID,
    moduleId: 'mod-js-3',
    slug: 'objects-and-methods',
    title: 'Object Literals, Properties, and this Binding',
    introduction:
      'Objects group related properties and methods under key-value pairs and serve as the primary building block for structured data in JavaScript.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 13,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 10,
    learningObjectives: [
      'Read and update object properties with dot and bracket notation',
      'Iterate over object entries with Object.entries()',
    ],
    sections: [
      {
        id: 'sec-js-10-1',
        heading: 'Working with Object Properties',
        paragraphs: [
          'Use Object.keys(), Object.values(), and Object.entries() to inspect objects cleanly.',
        ],
        example: {
          id: 'ex-js-10-1',
          title: 'Object Methods and Entries',
          language: 'javascript',
          code: `const course = {\n  title: "JS Fundamentals",\n  lessons: 16,\n  summary() {\n    return \`\${this.title} (\${this.lessons})\`;\n  },\n};\n\nconsole.log(course.summary());`,
          expectedOutput: 'JS Fundamentals (16)',
          executable: true,
        },
      },
    ],
    summary: [
      'Object literals group named fields and behavior.',
      'Use shorthand method syntax for methods that reference `this`.',
    ],
  },
  {
    id: 'js-l11',
    courseId: COURSE_ID,
    moduleId: 'mod-js-3',
    slug: 'destructuring-and-spread',
    title: 'Array/Object Destructuring and Spread/Rest Syntax',
    introduction:
      'Destructuring unpacks values from arrays and objects into local variables, while spread (...) creates shallow copies and merges objects immutably.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 11,
    learningObjectives: [
      'Extract properties with object destructuring and defaults',
      'Clone and merge objects and arrays with spread (...)',
    ],
    sections: [
      {
        id: 'sec-js-11-1',
        heading: 'Unpacking and Immutable Updates',
        paragraphs: [
          'Spread syntax makes it easy to produce updated copies without mutating existing objects.',
        ],
        example: {
          id: 'ex-js-11-1',
          title: 'Destructuring and Spread',
          language: 'javascript',
          code: `const user = { name: "Asha", role: "learner" };\nconst updated = { ...user, role: "pro-learner" };\nconst { name, role } = updated;\n\nconsole.log(name, "->", role);`,
          expectedOutput: 'Asha -> pro-learner',
          executable: true,
        },
      },
    ],
    summary: [
      'Destructuring extracts values concisely.',
      'Spread (...) creates shallow copies for immutable updates.',
    ],
  },
  {
    id: 'js-l12',
    courseId: COURSE_ID,
    moduleId: 'mod-js-3',
    slug: 'json-and-data-serialization',
    title: 'Parsing and Stringifying JSON Data',
    introduction:
      'JSON (JavaScript Object Notation) is the standard wire format for web APIs and configuration files.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 11,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 12,
    learningObjectives: [
      'Serialize objects with JSON.stringify()',
      'Parse JSON strings safely with JSON.parse() inside try/catch',
    ],
    sections: [
      {
        id: 'sec-js-12-1',
        heading: 'Round-Tripping JSON',
        paragraphs: [
          'JSON keys must be double-quoted strings, and functions or undefined values are omitted during serialization.',
        ],
        example: {
          id: 'ex-js-12-1',
          title: 'JSON.stringify and JSON.parse',
          language: 'javascript',
          code: `const payload = { course: "JS", progress: 75 };\nconst serialized = JSON.stringify(payload);\nconst parsed = JSON.parse(serialized);\n\nconsole.log(serialized);\nconsole.log("Progress:", parsed.progress);`,
          expectedOutput: '{"course":"JS","progress":75}\nProgress: 75',
          executable: true,
        },
      },
    ],
    summary: [
      'JSON.stringify converts JS values to JSON text.',
      'Always wrap untrusted JSON.parse() calls in try/catch.',
    ],
  },

  // Module 4: Modern Asynchronous Basics
  {
    id: 'js-l13',
    courseId: COURSE_ID,
    moduleId: 'mod-js-4',
    slug: 'callbacks-and-event-loop',
    title: 'Synchronous vs Asynchronous Execution and Callbacks',
    introduction:
      'JavaScript runs on a single main thread and uses an event loop to schedule asynchronous callbacks after synchronous work completes.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 13,
    learningObjectives: [
      'Distinguish synchronous call-stack execution from queued callbacks',
      'Pass callback functions to asynchronous APIs',
    ],
    sections: [
      {
        id: 'sec-js-13-1',
        heading: 'Execution Order',
        paragraphs: [
          'Even a timer with a 0ms delay runs only after the current synchronous call stack finishes.',
        ],
        example: {
          id: 'ex-js-13-1',
          title: 'Sync vs Microtask Order',
          language: 'javascript',
          code: `console.log("1. Sync start");\nPromise.resolve().then(() => console.log("3. Microtask"));\nconsole.log("2. Sync end");`,
          expectedOutput: '1. Sync start\n2. Sync end\n3. Microtask',
          executable: true,
        },
      },
    ],
    summary: [
      'Synchronous statements always finish before queued callbacks run.',
      'Microtasks (Promise callbacks) run before macrotasks (setTimeout).',
    ],
  },
  {
    id: 'js-l14',
    courseId: COURSE_ID,
    moduleId: 'mod-js-4',
    slug: 'promises-and-chaining',
    title: 'Creating and Chaining Promises',
    introduction:
      'A Promise represents an eventual value that transitions from pending to either fulfilled or rejected.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 14,
    learningObjectives: [
      'Chain transformations with .then() and handle failures with .catch()',
      'Run independent promises concurrently with Promise.all()',
    ],
    sections: [
      {
        id: 'sec-js-14-1',
        heading: 'Promise Chaining',
        paragraphs: [
          'Returning a value from .then() passes it to the next .then() in the chain, keeping async flows flat.',
        ],
        example: {
          id: 'ex-js-14-1',
          title: 'Chaining Resolved Promises',
          language: 'javascript',
          code: `Promise.resolve(10)\n  .then((n) => n * 2)\n  .then((n) => n + 5)\n  .then((result) => console.log("Result:", result));`,
          expectedOutput: 'Result: 25',
          executable: true,
        },
      },
    ],
    summary: [
      'Promises avoid deeply nested callback pyramids.',
      'Attach .catch() to handle rejections.',
    ],
  },
  {
    id: 'js-l15',
    courseId: COURSE_ID,
    moduleId: 'mod-js-4',
    slug: 'async-await-patterns',
    title: 'Writing Readable Async Code with async/await',
    introduction:
      'async/await builds on Promises to let you write asynchronous workflows in a clear top-to-bottom style.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 15,
    learningObjectives: [
      'Declare async functions and await Promises',
      'Avoid sequential bottlenecks when tasks can run in parallel',
    ],
    sections: [
      {
        id: 'sec-js-15-1',
        heading: 'Async Functions',
        paragraphs: [
          'Every async function automatically returns a Promise. Inside it, await pauses execution until the awaited Promise settles.',
        ],
        example: {
          id: 'ex-js-15-1',
          title: 'Async/Await Flow',
          language: 'javascript',
          code: `async function fetchLessonCount() {\n  const count = await Promise.resolve(16);\n  return \`Total lessons: \${count}\`;\n}\n\nfetchLessonCount().then((msg) => console.log(msg));`,
          expectedOutput: 'Total lessons: 16',
          executable: true,
        },
      },
    ],
    summary: [
      'async functions always return a Promise.',
      'Use Promise.all() with await for parallel independent requests.',
    ],
  },
  {
    id: 'js-l16',
    courseId: COURSE_ID,
    moduleId: 'mod-js-4',
    slug: 'error-handling-in-js',
    title: 'Throwing and Catching Errors in Sync and Async Code',
    introduction:
      'Robust JavaScript applications validate inputs early, throw descriptive Error instances, and handle failures cleanly with try/catch.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 13,
    accessLevel: 'PRO',
    previewEnabled: false,
    order: 16,
    learningObjectives: [
      'Throw meaningful Error objects on invalid state',
      'Handle rejected Promises with try/catch inside async functions',
    ],
    sections: [
      {
        id: 'sec-js-16-1',
        heading: 'Structured Error Handling',
        paragraphs: [
          'Always throw Error instances (or subclasses) rather than plain strings so stack traces are preserved.',
        ],
        example: {
          id: 'ex-js-16-1',
          title: 'Catching Validation Errors',
          language: 'javascript',
          code: `function parsePositive(value) {\n  if (typeof value !== "number" || value <= 0) {\n    throw new Error("Expected a positive number");\n  }\n  return value;\n}\n\ntry {\n  console.log(parsePositive(-3));\n} catch (err) {\n  console.log("Caught:", err.message);\n}`,
          expectedOutput: 'Caught: Expected a positive number',
          executable: true,
        },
      },
    ],
    summary: [
      'Throw Error objects to preserve stack traces.',
      'try/catch works for both synchronous throws and awaited Promise rejections.',
    ],
  },
];
