export type ExecutionMode = 'interpret' | 'compile';

export type LanguageId =
  | 'python'
  | 'c'
  | 'cpp'
  | 'java'
  | 'javascript'
  | 'php'
  | 'typescript'
  | 'csharp'
  | 'go'
  | 'rust';

export interface SampleProgram {
  id: string;
  title: string;
  description: string;
  code: string;
  stdin?: string;
}

export interface LanguageLimits {
  cpuTimeLimitSec: number;
  wallTimeLimitSec: number;
  memoryLimitKb: number;
  maxOutputBytes: number;
}

export interface LanguageConfig {
  id: LanguageId;
  displayName: string;
  fileName: string;
  fileExtension: string;
  editorLanguage: string;
  runtimeVersion: string;
  judge0LanguageId: number;
  executionMode: ExecutionMode;
  enabled: boolean;
  starterCode: string;
  samples: SampleProgram[];
  limits: LanguageLimits;
}

const DEFAULT_LIMITS: LanguageLimits = {
  cpuTimeLimitSec: 5,
  wallTimeLimitSec: 10,
  memoryLimitKb: 128000,
  maxOutputBytes: 65536,
};

export const LANGUAGE_REGISTRY: Record<LanguageId, LanguageConfig> = {
  python: {
    id: 'python',
    displayName: 'Python',
    fileName: 'main.py',
    fileExtension: '.py',
    editorLanguage: 'python',
    runtimeVersion: 'Python 3.12.5',
    judge0LanguageId: 100,
    executionMode: 'interpret',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `print("Hello, World!")\n`,
    samples: [
      {
        id: 'py-hello',
        title: 'Hello World',
        description: 'Basic print output in Python',
        code: `print("Hello, World!")\n`,
      },
      {
        id: 'py-input',
        title: 'User Input (stdin)',
        description: 'Read a name from standard input and greet the user',
        code: `name = input("Enter your name: ")\nprint("Hello,", name)\n`,
        stdin: 'Batman\n',
      },
      {
        id: 'py-loop-func',
        title: 'Functions, Loops & Lists',
        description: 'Filter even numbers and compute their sum',
        code: `def sum_evens(numbers):\n    return sum(n for n in numbers if n % 2 == 0)\n\nnums = [1, 2, 3, 4, 5, 6, 7, 8]\nprint("Numbers:", nums)\nprint("Sum of evens:", sum_evens(nums))\n`,
      },
      {
        id: 'py-error-handling',
        title: 'Exception Handling',
        description: 'Demonstrate try/except division safety',
        code: `def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError as err:\n        return f"Error: {err}"\n\nprint(safe_divide(10, 2))\nprint(safe_divide(10, 0))\n`,
      },
    ],
  },
  c: {
    id: 'c',
    displayName: 'C',
    fileName: 'main.c',
    fileExtension: '.c',
    editorLanguage: 'c',
    runtimeVersion: 'GCC 14.1.0',
    judge0LanguageId: 103,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n`,
    samples: [
      {
        id: 'c-hello',
        title: 'Hello World',
        description: 'Standard C printf program',
        code: `#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n`,
      },
      {
        id: 'c-input',
        title: 'User Input & Conditionals',
        description: 'Read an integer from stdin and check parity',
        code: `#include <stdio.h>\n\nint main() {\n    int n;\n    if (scanf("%d", &n) != 1) {\n        printf("Invalid input\\n");\n        return 1;\n    }\n    printf("%d is %s\\n", n, (n % 2 == 0) ? "even" : "odd");\n    return 0;\n}\n`,
        stdin: '42\n',
      },
      {
        id: 'c-array-func',
        title: 'Arrays & Functions',
        description: 'Compute array average using a helper function',
        code: `#include <stdio.h>\n\ndouble average(const int arr[], int len) {\n    int sum = 0;\n    for (int i = 0; i < len; i++) sum += arr[i];\n    return (double)sum / len;\n}\n\nint main() {\n    int values[] = {10, 20, 30, 40, 50};\n    printf("Average: %.2f\\n", average(values, 5));\n    return 0;\n}\n`,
      },
    ],
  },
  cpp: {
    id: 'cpp',
    displayName: 'C++',
    fileName: 'main.cpp',
    fileExtension: '.cpp',
    editorLanguage: 'cpp',
    runtimeVersion: 'G++ 14.1.0',
    judge0LanguageId: 105,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n`,
    samples: [
      {
        id: 'cpp-hello',
        title: 'Hello World',
        description: 'Standard C++ iostream output',
        code: `#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n`,
      },
      {
        id: 'cpp-input',
        title: 'User Input & Vectors',
        description: 'Read N and N numbers from stdin, then sort',
        code: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n;\n    if (!(cin >> n)) return 1;\n    vector<int> nums(n);\n    for (int i = 0; i < n; ++i) cin >> nums[i];\n    sort(nums.begin(), nums.end());\n    cout << "Sorted:";\n    for (int x : nums) cout << " " << x;\n    cout << endl;\n    return 0;\n}\n`,
        stdin: '5\n9 2 7 1 5\n',
      },
    ],
  },
  java: {
    id: 'java',
    displayName: 'Java',
    fileName: 'Main.java',
    fileExtension: '.java',
    editorLanguage: 'java',
    runtimeVersion: 'OpenJDK 13.0.1',
    judge0LanguageId: 62,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
    samples: [
      {
        id: 'java-hello',
        title: 'Hello World',
        description: 'Standard Java Main class',
        code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
      },
      {
        id: 'java-input',
        title: 'Scanner Input & Loops',
        description: 'Read a name and repeat greeting',
        code: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String name = sc.hasNextLine() ? sc.nextLine() : "World";\n        System.out.println("Hello, " + name + "!");\n    }\n}\n`,
        stdin: 'CodeOrbit\n',
      },
    ],
  },
  javascript: {
    id: 'javascript',
    displayName: 'JavaScript',
    fileName: 'main.js',
    fileExtension: '.js',
    editorLanguage: 'javascript',
    runtimeVersion: 'Node.js 22.08.0',
    judge0LanguageId: 102,
    executionMode: 'interpret',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `console.log("Hello, World!");\n`,
    samples: [
      {
        id: 'js-hello',
        title: 'Hello World',
        description: 'Console output in Node.js',
        code: `console.log("Hello, World!");\n`,
      },
      {
        id: 'js-input',
        title: 'Reading Stdin (fs.readFileSync)',
        description: 'Read standard input synchronously in Node.js',
        code: `const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\nconsole.log("Hello,", input || "World");\n`,
        stdin: 'Developer\n',
      },
      {
        id: 'js-array-fn',
        title: 'Functions & Array Methods',
        description: 'Map, filter, and reduce over an array',
        code: `const nums = [1, 2, 3, 4, 5, 6];\nconst evenSquares = nums.filter(n => n % 2 === 0).map(n => n * n);\nconsole.log("Even squares:", evenSquares);\n`,
      },
    ],
  },
  php: {
    id: 'php',
    displayName: 'PHP',
    fileName: 'main.php',
    fileExtension: '.php',
    editorLanguage: 'php',
    runtimeVersion: 'PHP 8.3.11',
    judge0LanguageId: 98,
    executionMode: 'interpret',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `<?php\necho "Hello, World!\\n";\n`,
    samples: [
      {
        id: 'php-hello',
        title: 'Hello World',
        description: 'Basic echo output in PHP',
        code: `<?php\necho "Hello, World!\\n";\n`,
      },
      {
        id: 'php-input',
        title: 'User Input (stdin)',
        description: 'Read a line from STDIN and greet the user',
        code: `<?php\n$name = trim(fgets(STDIN));\necho "Hello, " . ($name ?: "World") . "!\\n";\n`,
        stdin: 'Batman\n',
      },
      {
        id: 'php-array-fn',
        title: 'Arrays & Functions',
        description: 'Filter even numbers and compute sum',
        code: `<?php\n$nums = [1, 2, 3, 4, 5, 6];\n$evens = array_filter($nums, fn($n) => $n % 2 === 0);\necho "Sum of evens: " . array_sum($evens) . "\\n";\n`,
      },
    ],
  },
  typescript: {
    id: 'typescript',
    displayName: 'TypeScript',
    fileName: 'main.ts',
    fileExtension: '.ts',
    editorLanguage: 'typescript',
    runtimeVersion: 'TypeScript 5.6.2',
    judge0LanguageId: 101,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `const greeting: string = "Hello, World!";\nconsole.log(greeting);\n`,
    samples: [
      {
        id: 'ts-hello',
        title: 'Hello World',
        description: 'Typed greeting in TypeScript',
        code: `const greeting: string = "Hello, World!";\nconsole.log(greeting);\n`,
      },
      {
        id: 'ts-input',
        title: 'User Input (stdin)',
        description: 'Read standard input in TypeScript',
        code: `declare function require(name: string): { readFileSync(fd: number, enc: string): string };\nconst fs = require("fs");\n\nconst name: string = fs.readFileSync(0, "utf8").trim();\nconsole.log(\`Hello, \${name || "World"}!\`);\n`,
        stdin: 'CodeOrbit\n',
      },
      {
        id: 'ts-interfaces',
        title: 'Interfaces & Generics',
        description: 'Typed data modeling with interfaces',
        code: `interface User {\n  id: number;\n  name: string;\n}\n\nfunction formatUser(user: User): string {\n  return \`#\${user.id}: \${user.name}\`;\n}\n\nconsole.log(formatUser({ id: 1, name: "Ada Lovelace" }));\n`,
      },
    ],
  },
  csharp: {
    id: 'csharp',
    displayName: 'C#',
    fileName: 'Main.cs',
    fileExtension: '.cs',
    editorLanguage: 'csharp',
    runtimeVersion: 'Mono 6.6.0.161',
    judge0LanguageId: 51,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, World!");\n    }\n}\n`,
    samples: [
      {
        id: 'cs-hello',
        title: 'Hello World',
        description: 'Standard C# Console output',
        code: `using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, World!");\n    }\n}\n`,
      },
      {
        id: 'cs-input',
        title: 'User Input (stdin)',
        description: 'Read a line from Console.ReadLine',
        code: `using System;\n\nclass Program {\n    static void Main() {\n        string name = Console.ReadLine() ?? "World";\n        Console.WriteLine($"Hello, {name}!");\n    }\n}\n`,
        stdin: 'Batman\n',
      },
    ],
  },
  go: {
    id: 'go',
    displayName: 'Go',
    fileName: 'main.go',
    fileExtension: '.go',
    editorLanguage: 'go',
    runtimeVersion: 'Go 1.23.5',
    judge0LanguageId: 107,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, World!")\n}\n`,
    samples: [
      {
        id: 'go-hello',
        title: 'Hello World',
        description: 'Standard Go fmt.Println program',
        code: `package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("Hello, World!")\n}\n`,
      },
      {
        id: 'go-input',
        title: 'User Input (stdin)',
        description: 'Read a line with bufio.Scanner',
        code: `package main\n\nimport (\n\t"bufio"\n\t"fmt"\n\t"os"\n)\n\nfunc main() {\n\tscanner := bufio.NewScanner(os.Stdin)\n\tname := "World"\n\tif scanner.Scan() {\n\t\tname = scanner.Text()\n\t}\n\tfmt.Printf("Hello, %s!\\n", name)\n}\n`,
        stdin: 'Gopher\n',
      },
    ],
  },
  rust: {
    id: 'rust',
    displayName: 'Rust',
    fileName: 'main.rs',
    fileExtension: '.rs',
    editorLanguage: 'rust',
    runtimeVersion: 'Rust 1.85.0',
    judge0LanguageId: 108,
    executionMode: 'compile',
    enabled: true,
    limits: DEFAULT_LIMITS,
    starterCode: `fn main() {\n    println!("Hello, World!");\n}\n`,
    samples: [
      {
        id: 'rust-hello',
        title: 'Hello World',
        description: 'Standard Rust println! macro',
        code: `fn main() {\n    println!("Hello, World!");\n}\n`,
      },
      {
        id: 'rust-input',
        title: 'User Input (stdin)',
        description: 'Read a line from std::io::stdin',
        code: `use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    let name = input.trim();\n    println!("Hello, {}!", if name.is_empty() { "World" } else { name });\n}\n`,
        stdin: 'Ferris\n',
      },
    ],
  },
};

export const SUPPORTED_LANGUAGES = Object.values(LANGUAGE_REGISTRY).filter((l) => l.enabled);

export function getLanguageConfig(id: string): LanguageConfig | undefined {
  if (id in LANGUAGE_REGISTRY) {
    const cfg = LANGUAGE_REGISTRY[id as LanguageId];
    return cfg.enabled ? cfg : undefined;
  }
  return undefined;
}
