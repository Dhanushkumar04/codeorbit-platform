import { TutorialTrack } from '@codeorbit/shared';

export const TUTORIAL_TRACKS: TutorialTrack[] = [
  {
    id: 'python',
    name: 'Python',
    tagline: 'Readable, beginner-friendly programming from basics to file handling.',
    description:
      'Learn Python step by step with runnable examples, clear syntax explanations, and interactive Code Visualizer support.',
    difficulty: 'Beginner',
    compilerLanguageId: 'python',
    visualizerSupported: true,
    isCompleteBeginnerTrack: true,
    chapters: [
      { id: 'py-fundamentals', title: '1. Python Fundamentals', description: 'Syntax, variables, data types, operators, and I/O.' },
      { id: 'py-flow', title: '2. Flow Control', description: 'Conditional branching and loops.' },
      { id: 'py-functions', title: '3. Functions', description: 'Reusable functions, arguments, and return values.' },
      { id: 'py-collections', title: '4. Data Structures', description: 'Lists, tuples, dictionaries, and sets.' },
      { id: 'py-strings', title: '5. Strings', description: 'Working with text and built-in string methods.' },
      { id: 'py-files-errors', title: '6. Exceptions & Files', description: 'Handling runtime errors and reading/writing files.' },
    ],
  },
  {
    id: 'c',
    name: 'C',
    tagline: 'Foundational systems programming, memory concepts, and structured logic.',
    description:
      'Build a strong foundation in C syntax, static types, control flow, functions, and arrays with GCC 14 compilation.',
    difficulty: 'Beginner',
    compilerLanguageId: 'c',
    visualizerSupported: false,
    isCompleteBeginnerTrack: false,
    chapters: [
      { id: 'c-basics', title: '1. C Fundamentals', description: 'Program structure, variables, types, and operators.' },
      { id: 'c-control', title: '2. Control Flow & Functions', description: 'Conditionals, loops, functions, and arrays.' },
    ],
  },
  {
    id: 'cpp',
    name: 'C++',
    tagline: 'High-performance programming with standard I/O, types, and functions.',
    description:
      'Learn core C++ syntax, iostream input/output, operators, loops, functions, and arrays compiled with G++ 14.',
    difficulty: 'Beginner',
    compilerLanguageId: 'cpp',
    visualizerSupported: false,
    isCompleteBeginnerTrack: false,
    chapters: [
      { id: 'cpp-basics', title: '1. C++ Fundamentals', description: 'Program structure, variables, types, and operators.' },
      { id: 'cpp-control', title: '2. Control Flow & Functions', description: 'Conditionals, loops, functions, and arrays.' },
    ],
  },
  {
    id: 'java',
    name: 'Java',
    tagline: 'Strongly typed, class-based programming with OpenJDK.',
    description:
      'Master Java program structure, primitive types, operators, control flow, methods, and arrays.',
    difficulty: 'Beginner',
    compilerLanguageId: 'java',
    visualizerSupported: false,
    isCompleteBeginnerTrack: false,
    chapters: [
      { id: 'java-basics', title: '1. Java Fundamentals', description: 'Classes, main method, variables, types, and operators.' },
      { id: 'java-control', title: '2. Control Flow & Methods', description: 'Conditionals, loops, methods, and arrays.' },
    ],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    tagline: 'The language of the web—from core syntax to DOM manipulation.',
    description:
      'Learn modern JavaScript variables, types, loops, functions, arrays, objects, and DOM basics with Node.js execution and Code Visualizer support.',
    difficulty: 'Beginner',
    compilerLanguageId: 'javascript',
    visualizerSupported: true,
    isCompleteBeginnerTrack: false,
    chapters: [
      { id: 'js-basics', title: '1. JavaScript Fundamentals', description: 'Variables, types, operators, conditions, and loops.' },
      { id: 'js-structures', title: '2. Functions, Data & DOM', description: 'Functions, arrays, objects, and browser DOM basics.' },
    ],
  },
];
