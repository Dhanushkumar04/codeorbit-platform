import { CourseLesson } from '@codeorbit/shared';

const COURSE_ID = 'course-python-fundamentals';

export const PYTHON_COURSE_LESSONS: CourseLesson[] = [
  // Module 1: Getting Started with Python
  {
    id: 'py-l1',
    courseId: COURSE_ID,
    moduleId: 'mod-py-1',
    slug: 'python-introduction-and-syntax',
    title: 'Python Syntax, Indentation, and Your First Program',
    introduction:
      'Python emphasizes readability by using indentation instead of curly braces to define code blocks. In this lesson, you will write your first Python script and learn how Python executes statements top to bottom.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 10,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 1,
    learningObjectives: [
      'Print formatted output to the console using print()',
      'Understand how Python uses indentation for block structure',
      'Add clear single-line comments with #',
    ],
    sections: [
      {
        id: 'sec-py-1-1',
        heading: 'Statements and Console Output',
        paragraphs: [
          'Every Python file is a sequence of statements executed from top to bottom. The built-in print() function writes values to standard output followed by a newline.',
          'Unlike C or Java, Python does not require semicolons at the end of statements or a mandatory main() wrapper for simple scripts.',
        ],
        syntax: 'print(value1, value2, sep=" ", end="\\n")',
        note: 'Use # to write comments that explain why a block of code exists; Python ignores everything after # on that line.',
        example: {
          id: 'ex-py-1-1',
          title: 'First Python Program',
          language: 'python',
          code: `# Print a greeting and a simple calculation\nprint("Welcome to CodeOrbit Python!")\nprint("2 + 3 =", 2 + 3)`,
          expectedOutput: 'Welcome to CodeOrbit Python!\n2 + 3 = 5',
          executable: true,
        },
      },
      {
        id: 'sec-py-1-2',
        heading: 'Indentation Rules',
        paragraphs: [
          'Python groups statements into blocks (such as inside an if statement or a function) using consistent leading spaces. Four spaces per indentation level is the standard convention.',
        ],
        commonMistake:
          'Mixing tabs and spaces or indenting a top-level line unexpectedly causes an IndentationError before the script even runs.',
      },
    ],
    exercise: {
      prompt:
        'Update the program to print your target language on the first line and the result of 12 * 4 on the second line.',
      hint: 'Pass two separate print() calls: one with a string and one with 12 * 4.',
      starterCode: `print("Learning: Python")\nprint(12 * 4)`,
      expectedOutput: 'Learning: Python\n48',
      language: 'python',
      executable: true,
    },
    summary: [
      'Python executes statements sequentially without requiring semicolons.',
      'Consistent 4-space indentation defines code blocks.',
      'print() displays values and # starts a comment.',
    ],
    relatedTutorialHref: '/learn/python',
  },
  {
    id: 'py-l2',
    courseId: COURSE_ID,
    moduleId: 'mod-py-1',
    slug: 'variables-and-data-types',
    title: 'Variables, Naming Rules, and Core Data Types',
    introduction:
      'Variables bind descriptive names to values in memory. Python is dynamically typed, meaning a variable refers to an object whose type is determined at runtime.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 2,
    learningObjectives: [
      'Assign values to variables using =',
      'Identify int, float, str, and bool types with type()',
      'Follow PEP 8 snake_case naming conventions',
    ],
    sections: [
      {
        id: 'sec-py-2-1',
        heading: 'Binding Names to Values',
        paragraphs: [
          'Assign a variable by writing name = value. Variable names must start with a letter or underscore and can contain letters, digits, and underscores.',
        ],
        syntax: 'variable_name = value',
        example: {
          id: 'ex-py-2-1',
          title: 'Inspecting Core Data Types',
          language: 'python',
          code: `course_name = "Python Fundamentals"\nlesson_count = 16\ncompletion_rate = 0.75\nis_open = True\n\nprint(course_name, type(course_name).__name__)\nprint(lesson_count, type(lesson_count).__name__)\nprint(completion_rate, type(completion_rate).__name__)\nprint(is_open, type(is_open).__name__)`,
          expectedOutput:
            'Python Fundamentals str\n16 int\n0.75 float\nTrue bool',
          executable: true,
        },
      },
      {
        id: 'sec-py-2-2',
        heading: 'Dynamic Typing and Reassignment',
        paragraphs: [
          'Because names are references, you can reassign a variable to a new value. However, keeping a variable’s type consistent makes code much easier to reason about.',
        ],
        commonMistake:
          'Avoid naming variables after built-in functions like list, str, or sum, which shadows the built-in name.',
      },
    ],
    summary: [
      'Use snake_case for variable names in Python.',
      'The four core scalar types are int, float, str, and bool.',
      'type(value) reveals the runtime type of any object.',
    ],
  },
  {
    id: 'py-l3',
    courseId: COURSE_ID,
    moduleId: 'mod-py-1',
    slug: 'numbers-and-arithmetic',
    title: 'Numeric Types, Arithmetic Operators, and Type Conversion',
    introduction:
      'Python distinguishes between exact integers (int) and floating-point numbers (float) and provides operators for division, floor division, modulo, and exponentiation.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 3,
    learningObjectives: [
      'Use +, -, *, /, //, %, and ** operators accurately',
      'Distinguish true division (/) from floor division (//)',
      'Convert between strings, ints, and floats using int(), float(), and str()',
    ],
    sections: [
      {
        id: 'sec-py-3-1',
        heading: 'Division, Remainder, and Powers',
        paragraphs: [
          'The / operator always returns a float (even 8 / 2 produces 4.0). Use // for integer floor division and % for the remainder.',
        ],
        syntax: 'quotient = a // b\nremainder = a % b\npower = a ** b',
        example: {
          id: 'ex-py-3-1',
          title: 'Arithmetic Operators in Action',
          language: 'python',
          code: `total_minutes = 135\nhours = total_minutes // 60\nminutes = total_minutes % 60\n\nprint("Hours:", hours)\nprint("Minutes:", minutes)\nprint("2^8 =", 2 ** 8)`,
          expectedOutput: 'Hours: 2\nMinutes: 15\n2^8 = 256',
          executable: true,
        },
      },
      {
        id: 'sec-py-3-2',
        heading: 'Explicit Type Conversion',
        paragraphs: [
          'Input read from files or users arrives as strings. Convert explicitly with int("42") or float("3.14") before performing arithmetic.',
        ],
        commonMistake:
          'Calling int("3.9") raises a ValueError because the string contains a decimal point; use int(float("3.9")) when converting decimal strings.',
      },
    ],
    summary: [
      '/ always yields a float; // performs floor division.',
      '% computes the remainder and ** computes powers.',
      'Convert text to numbers explicitly with int() or float().',
    ],
  },
  {
    id: 'py-l4',
    courseId: COURSE_ID,
    moduleId: 'mod-py-1',
    slug: 'strings-and-formatting',
    title: 'Working with Strings, Slicing, and f-Strings',
    introduction:
      'Strings represent immutable sequences of Unicode characters. Python provides clean slicing syntax, built-in transformation methods, and f-strings for readable interpolation.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 4,
    learningObjectives: [
      'Index and slice strings using [start:stop]',
      'Transform text with strip(), lower(), upper(), and replace()',
      'Format dynamic values cleanly with f-strings',
    ],
    sections: [
      {
        id: 'sec-py-4-1',
        heading: 'Indexing, Slicing, and f-Strings',
        paragraphs: [
          'String indices start at 0 from the left and -1 from the right. Slicing with text[start:stop] includes start and excludes stop.',
          'Prefixing a string literal with f allows embedding any Python expression inside curly braces.',
        ],
        syntax: 'f"Hello, {name}! Score: {score:.1f}%"',
        example: {
          id: 'ex-py-4-1',
          title: 'String Slicing and f-Strings',
          language: 'python',
          code: `raw_title = "  codeorbit python  "\nclean_title = raw_title.strip().title()\nword = "Python"\n\nprint(clean_title)\nprint("First 2 chars:", word[:2])\nprint(f"Course: {clean_title} ({len(word)} letters)")`,
          expectedOutput:
            'Codeorbit Python\nFirst 2 chars: Py\nCourse: Codeorbit Python (6 letters)',
          executable: true,
        },
      },
      {
        id: 'sec-py-4-2',
        heading: 'Immutability of Strings',
        paragraphs: [
          'String methods like .strip() and .replace() return a new string rather than modifying the original string in place.',
        ],
        commonMistake:
          'Calling text.strip() without assigning the result leaves text unchanged.',
      },
    ],
    summary: [
      'Strings are immutable; methods return new strings.',
      'Slices use half-open intervals [start:stop].',
      'f-strings provide concise, readable string interpolation.',
    ],
  },

  // Module 2: Control Flow and Logic
  {
    id: 'py-l5',
    courseId: COURSE_ID,
    moduleId: 'mod-py-2',
    slug: 'booleans-and-comparisons',
    title: 'Booleans, Comparison Operators, and Logical Expressions',
    introduction:
      'Control flow relies on boolean expressions that evaluate to True or False. Python provides comparison operators, logical connectives (and, or, not), and membership checks (in).',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 5,
    learningObjectives: [
      'Combine comparisons using and, or, and not',
      'Use chained comparisons like 10 <= x <= 20',
      'Understand truthy and falsy values in Python',
    ],
    sections: [
      {
        id: 'sec-py-5-1',
        heading: 'Comparisons and Logical Operators',
        paragraphs: [
          'Comparison operators (==, !=, <, <=, >, >=) evaluate to a bool. Python also supports mathematical chained comparisons such as 0 <= score <= 100.',
        ],
        example: {
          id: 'ex-py-5-1',
          title: 'Evaluating Eligibility Rules',
          language: 'python',
          code: `score = 84\nhas_submitted = True\n\npassed = 70 <= score <= 100 and has_submitted\nprint("Passed:", passed)\nprint("In range:", 80 <= score <= 90)`,
          expectedOutput: 'Passed: True\nIn range: True',
          executable: true,
        },
      },
      {
        id: 'sec-py-5-2',
        heading: 'Truthy and Falsy Values',
        paragraphs: [
          'Empty collections ([], {}, ""), 0, and None evaluate to False in boolean contexts, while non-empty collections and non-zero numbers evaluate to True.',
        ],
        commonMistake:
          'Using = (assignment) instead of == (equality comparison) inside conditions causes a SyntaxError.',
      },
    ],
    summary: [
      'Use and, or, not instead of &&, ||, ! in Python.',
      'Chained comparisons like a < b < c are valid and idiomatic.',
      'Empty containers, 0, and None are falsy.',
    ],
  },
  {
    id: 'py-l6',
    courseId: COURSE_ID,
    moduleId: 'mod-py-2',
    slug: 'conditional-statements',
    title: 'Decision Making with if, elif, and else',
    introduction:
      'Conditional statements let your program choose different execution paths depending on runtime data.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 6,
    learningObjectives: [
      'Write mutually exclusive branches with if, elif, and else',
      'Order conditions from most specific to most general',
      'Use conditional expressions for concise assignments',
    ],
    sections: [
      {
        id: 'sec-py-6-1',
        heading: 'Branching with if / elif / else',
        paragraphs: [
          'Python evaluates each condition from top to bottom and executes only the first branch whose condition is True.',
        ],
        syntax: 'if cond1:\n    ...\nelif cond2:\n    ...\nelse:\n    ...',
        example: {
          id: 'ex-py-6-1',
          title: 'Grade Classifier',
          language: 'python',
          code: `score = 88\n\nif score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelif score >= 70:\n    grade = "C"\nelse:\n    grade = "Review"\n\nprint("Grade:", grade)`,
          expectedOutput: 'Grade: B',
          executable: true,
        },
      },
      {
        id: 'sec-py-6-2',
        heading: 'Condition Ordering',
        paragraphs: [
          'Always place narrower or higher-threshold checks before broader ones, otherwise the broader branch will shadow the specific case.',
        ],
        commonMistake:
          'Forgetting the colon (:) at the end of an if, elif, or else header triggers a SyntaxError.',
      },
    ],
    summary: [
      'Only the first matching branch in an if/elif/else chain executes.',
      'Order conditions from strictest to broadest.',
    ],
  },
  {
    id: 'py-l7',
    courseId: COURSE_ID,
    moduleId: 'mod-py-2',
    slug: 'for-loops-and-ranges',
    title: 'Iterating with for Loops and range()',
    introduction:
      'A Python for loop iterates directly over items in a sequence—such as a list, string, or numeric range—making iteration concise and less error-prone.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 7,
    learningObjectives: [
      'Iterate over lists and strings directly with for',
      'Generate arithmetic sequences with range(start, stop, step)',
      'Access both index and value using enumerate()',
    ],
    sections: [
      {
        id: 'sec-py-7-1',
        heading: 'Direct Iteration and range()',
        paragraphs: [
          'range(n) generates integers from 0 up to n - 1. Passing start, stop, and step gives full control over numeric sequences.',
        ],
        example: {
          id: 'ex-py-7-1',
          title: 'Summing Even Numbers with range()',
          language: 'python',
          code: `total = 0\nfor num in range(2, 11, 2):\n    total += num\nprint("Sum of evens 2..10:", total)\n\nfor idx, lang in enumerate(["Python", "JS", "SQL"], start=1):\n    print(f"{idx}. {lang}")`,
          expectedOutput: 'Sum of evens 2..10: 30\n1. Python\n2. JS\n3. SQL',
          executable: true,
        },
      },
    ],
    summary: [
      'for loops iterate directly over elements of any iterable.',
      'range(start, stop, step) excludes the stop value.',
      'enumerate() pairs each element with its index.',
    ],
  },
  {
    id: 'py-l8',
    courseId: COURSE_ID,
    moduleId: 'mod-py-2',
    slug: 'while-loops-and-loop-control',
    title: 'while Loops, break, continue, and Loop Patterns',
    introduction:
      'Use while loops when repetition depends on a condition that changes dynamically rather than a fixed sequence.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 13,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 8,
    learningObjectives: [
      'Write terminating while loops with clear state updates',
      'Exit early with break and skip iterations with continue',
      'Avoid accidental infinite loops',
    ],
    sections: [
      {
        id: 'sec-py-8-1',
        heading: 'Condition-Driven Loops',
        paragraphs: [
          'A while loop checks its condition before every iteration. Make sure at least one variable in the condition progresses toward termination.',
        ],
        example: {
          id: 'ex-py-8-1',
          title: 'Countdown with continue and break',
          language: 'python',
          code: `n = 6\nwhile n > 0:\n    n -= 1\n    if n == 3:\n        continue\n    if n == 1:\n        break\n    print("Step:", n)`,
          expectedOutput: 'Step: 5\nStep: 4\nStep: 2',
          executable: true,
        },
      },
      {
        id: 'sec-py-8-2',
        heading: 'Preventing Infinite Loops',
        paragraphs: [
          'If a while condition never becomes False and no break is reached, the program loops forever until timed out.',
        ],
        commonMistake:
          'Placing continue before updating the loop counter causes an infinite loop because the counter never changes.',
      },
    ],
    summary: [
      'while loops repeat as long as a condition remains True.',
      'break exits the loop immediately; continue jumps to the next iteration.',
    ],
  },

  // Module 3: Functions and Modularity
  {
    id: 'py-l9',
    courseId: COURSE_ID,
    moduleId: 'mod-py-3',
    slug: 'defining-functions',
    title: 'Defining Functions, Parameters, and Return Values',
    introduction:
      'Functions package reusable logic behind a descriptive name, helping you eliminate duplication and test individual behaviors.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 9,
    learningObjectives: [
      'Define functions with def and accept parameters',
      'Return computed values with return',
      'Understand the difference between returning a value and printing it',
    ],
    sections: [
      {
        id: 'sec-py-9-1',
        heading: 'Parameters and return',
        paragraphs: [
          'When Python reaches a return statement, it immediately exits the function and hands the result back to the caller. Functions without an explicit return statement return None.',
        ],
        syntax: 'def function_name(param1, param2):\n    return result',
        example: {
          id: 'ex-py-9-1',
          title: 'Reusable Area Function',
          language: 'python',
          code: `def rectangle_area(width, height):\n    return width * height\n\narea = rectangle_area(5, 8)\nprint("Area:", area)`,
          expectedOutput: 'Area: 40',
          executable: true,
        },
      },
    ],
    summary: [
      'Functions encapsulate reusable behavior with def.',
      'return sends a value back to the caller; omitting it returns None.',
    ],
  },
  {
    id: 'py-l10',
    courseId: COURSE_ID,
    moduleId: 'mod-py-3',
    slug: 'default-and-keyword-arguments',
    title: 'Default Arguments, Keyword Arguments, and *args',
    introduction:
      'Python functions support flexible calling patterns including default parameter values, named keyword arguments, and variable-length positional arguments.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 10,
    learningObjectives: [
      'Provide sensible defaults for optional parameters',
      'Call functions using keyword arguments for clarity',
      'Accept arbitrary positional arguments with *args',
    ],
    sections: [
      {
        id: 'sec-py-10-1',
        heading: 'Flexible Function Signatures',
        paragraphs: [
          'Default parameters must appear after required positional parameters. Using *args collects any extra positional arguments into a tuple.',
        ],
        example: {
          id: 'ex-py-10-1',
          title: 'Defaults and *args',
          language: 'python',
          code: `def format_total(label, *amounts, currency="USD"):\n    total = sum(amounts)\n    return f"{label}: {total:.2f} {currency}"\n\nprint(format_total("Invoice", 19.5, 10.5))\nprint(format_total("Refund", 5, currency="EUR"))`,
          expectedOutput: 'Invoice: 30.00 USD\nRefund: 5.00 EUR',
          executable: true,
        },
      },
      {
        id: 'sec-py-10-2',
        heading: 'Mutable Default Pitfall',
        paragraphs: [
          'Default values are evaluated once when the function is defined, not on each call.',
        ],
        commonMistake:
          'Never use a mutable object like [] or {} as a default parameter; default to None and create a new list inside the function body.',
      },
    ],
    summary: [
      'Keyword arguments make call sites self-documenting.',
      '*args collects variable positional arguments as a tuple.',
      'Use None instead of mutable defaults like [].',
    ],
  },
  {
    id: 'py-l11',
    courseId: COURSE_ID,
    moduleId: 'mod-py-3',
    slug: 'variable-scope-and-lifetime',
    title: 'Local vs Global Scope and Clean Function Design',
    introduction:
      'Understanding where variables live prevents subtle state bugs and keeps functions predictable and testable.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 11,
    learningObjectives: [
      'Trace Python’s LEGB (Local, Enclosing, Global, Built-in) lookup order',
      'Prefer passing parameters and returning values over mutating globals',
    ],
    sections: [
      {
        id: 'sec-py-11-1',
        heading: 'Local Scope Isolation',
        paragraphs: [
          'Variables assigned inside a function are local to that function call and are discarded when the function returns.',
        ],
        example: {
          id: 'ex-py-11-1',
          title: 'Local vs Global Names',
          language: 'python',
          code: `tax_rate = 0.1\n\ndef apply_tax(price):\n    tax = price * tax_rate\n    return price + tax\n\nprint("Total:", apply_tax(50))`,
          expectedOutput: 'Total: 55.0',
          executable: true,
        },
      },
    ],
    summary: [
      'Variables created inside a function are local to that function.',
      'Pass inputs as parameters and return outputs rather than mutating globals.',
    ],
  },
  {
    id: 'py-l12',
    courseId: COURSE_ID,
    moduleId: 'mod-py-3',
    slug: 'modules-and-standard-library',
    title: 'Importing Modules and Using Python’s Standard Library',
    introduction:
      'Python ships with a rich standard library—including math, statistics, datetime, and json—so you rarely need to reinvent common utilities.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 12,
    learningObjectives: [
      'Import modules using import and from ... import ...',
      'Use math and statistics helpers in practical calculations',
    ],
    sections: [
      {
        id: 'sec-py-12-1',
        heading: 'Importing Standard Modules',
        paragraphs: [
          'Use import module_name to keep the module namespace intact, or from module_name import symbol to bring specific helpers into scope.',
        ],
        example: {
          id: 'ex-py-12-1',
          title: 'Using math and statistics',
          language: 'python',
          code: `import math\nfrom statistics import mean, median\n\nscores = [78, 85, 92, 88, 95]\nprint("Mean:", mean(scores))\nprint("Median:", median(scores))\nprint("Sqrt(144):", int(math.sqrt(144)))`,
          expectedOutput: 'Mean: 87.6\nMedian: 88\nSqrt(144): 12',
          executable: true,
        },
      },
    ],
    summary: [
      'import keeps module names qualified; from ... import brings specific names in.',
      'Explore math, statistics, datetime, and json before writing custom helpers.',
    ],
  },

  // Module 4: Core Collections and Error Handling
  {
    id: 'py-l13',
    courseId: COURSE_ID,
    moduleId: 'mod-py-4',
    slug: 'lists-and-list-operations',
    title: 'Creating, Indexing, and Modifying Python Lists',
    introduction:
      'Lists are ordered, mutable sequences that can hold collections of items and grow or shrink dynamically.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 13,
    learningObjectives: [
      'Create, index, slice, and append to lists',
      'Transform lists concisely with list comprehensions',
    ],
    sections: [
      {
        id: 'sec-py-13-1',
        heading: 'List Operations and Comprehensions',
        paragraphs: [
          'Lists support append(), extend(), pop(), and sort(). List comprehensions provide a compact syntax for transforming or filtering items.',
        ],
        example: {
          id: 'ex-py-13-1',
          title: 'List Transformation',
          language: 'python',
          code: `numbers = [3, 1, 4, 1, 5]\nnumbers.append(9)\nsquares = [n * n for n in numbers if n >= 3]\n\nprint("List:", numbers)\nprint("Squares >= 3:", squares)`,
          expectedOutput: 'List: [3, 1, 4, 1, 5, 9]\nSquares >= 3: [9, 16, 25, 81]',
          executable: true,
        },
      },
    ],
    summary: [
      'Lists preserve insertion order and can be mutated in place.',
      'List comprehensions combine mapping and filtering cleanly.',
    ],
  },
  {
    id: 'py-l14',
    courseId: COURSE_ID,
    moduleId: 'mod-py-4',
    slug: 'tuples-and-sets',
    title: 'Immutable Tuples and Unique-Element Sets',
    introduction:
      'Tuples represent fixed, immutable records, while sets store unordered collections of unique elements with fast membership testing.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 12,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 14,
    learningObjectives: [
      'Unpack tuples into named variables',
      'Deduplicate items and compute set intersections/unions',
    ],
    sections: [
      {
        id: 'sec-py-14-1',
        heading: 'Tuple Unpacking and Set Operations',
        paragraphs: [
          'Tuples are ideal for fixed-size coordinates or returning multiple values from a function. Sets automatically remove duplicates and support | (union) and & (intersection).',
        ],
        example: {
          id: 'ex-py-14-1',
          title: 'Tuples and Sets',
          language: 'python',
          code: `point = (10, 25)\nx, y = point\nprint(f"x={x}, y={y}")\n\nfrontend = {"HTML", "CSS", "JS"}\nbackend = {"Python", "SQL", "JS"}\nprint("Shared:", sorted(frontend & backend))`,
          expectedOutput: "x=10, y=25\nShared: ['JS']",
          executable: true,
        },
      },
    ],
    summary: [
      'Tuples are immutable sequences well-suited for structured records.',
      'Sets enforce uniqueness and provide fast membership and set algebra.',
    ],
  },
  {
    id: 'py-l15',
    courseId: COURSE_ID,
    moduleId: 'mod-py-4',
    slug: 'dictionaries-and-key-value-data',
    title: 'Dictionaries, Lookup Patterns, and Iteration',
    introduction:
      'Dictionaries map unique keys to values, enabling fast lookups for structured records, frequency counts, and configuration.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 15,
    learningObjectives: [
      'Read and update dictionary keys safely with .get()',
      'Iterate over keys, values, and .items()',
    ],
    sections: [
      {
        id: 'sec-py-15-1',
        heading: 'Safe Lookups and Frequency Counting',
        paragraphs: [
          'Using dict.get(key, default) prevents KeyError when a key might be absent.',
        ],
        example: {
          id: 'ex-py-15-1',
          title: 'Counting Word Frequencies',
          language: 'python',
          code: `words = ["python", "sql", "python", "js", "sql", "python"]\ncounts = {}\nfor w in words:\n    counts[w] = counts.get(w, 0) + 1\n\nfor lang, count in counts.items():\n    print(f"{lang}: {count}")`,
          expectedOutput: 'python: 3\nsql: 2\njs: 1',
          executable: true,
        },
      },
    ],
    summary: [
      'Dictionaries store key-value pairs with O(1) average lookup.',
      'Prefer .get(key, default) when keys may be missing.',
    ],
  },
  {
    id: 'py-l16',
    courseId: COURSE_ID,
    moduleId: 'mod-py-4',
    slug: 'handling-exceptions-safely',
    title: 'Try/Except Blocks and Writing Resilient Code',
    introduction:
      'Programs encounter invalid input, missing keys, and division by zero. Exception handling lets you catch specific errors and recover gracefully.',
    lessonType: 'INTERACTIVE',
    estimatedMinutes: 14,
    accessLevel: 'FREE',
    previewEnabled: true,
    order: 16,
    learningObjectives: [
      'Catch specific exception types with try/except',
      'Use else and finally clauses appropriately',
    ],
    sections: [
      {
        id: 'sec-py-16-1',
        heading: 'Catching Specific Exceptions',
        paragraphs: [
          'Always catch the narrowest exception type you expect (such as ValueError or ZeroDivisionError) instead of a bare except: block.',
        ],
        example: {
          id: 'ex-py-16-1',
          title: 'Safe Division Helper',
          language: 'python',
          code: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n\nprint("10 / 2 =", safe_divide(10, 2))\nprint("10 / 0 =", safe_divide(10, 0))`,
          expectedOutput: '10 / 2 = 5.0\n10 / 0 = None',
          executable: true,
        },
      },
      {
        id: 'sec-py-16-2',
        heading: 'Avoiding Bare Except Clauses',
        paragraphs: [
          'A bare except: hides typos, keyboard interrupts, and unexpected bugs.',
        ],
        commonMistake:
          'Never silence all exceptions with `except: pass` because it makes debugging failures nearly impossible.',
      },
    ],
    summary: [
      'Wrap fallible operations in try/except targeting specific exception classes.',
      'Use finally for cleanup that must run whether an error occurred or not.',
    ],
  },
];
