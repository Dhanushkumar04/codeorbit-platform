import { ReferenceLanguageOverview } from '@codeorbit/shared';

export const REFERENCE_LANGUAGES: ReferenceLanguageOverview[] = [
  {
    id: 'python',
    name: 'Python',
    compilerLanguageId: 'python',
    visualizerSupported: true,
    description:
      'Quick reference for Python 3.12 built-in functions, type constructors, list methods, and string methods.',
    categories: ['Built-in Functions', 'Built-in Types', 'List Methods', 'String Methods'],
    popularSlugs: ['print', 'len', 'range', 'sorted', 'split'],
    officialDocsLabel: 'Python 3 Official Docs',
    officialDocsUrl: 'https://docs.python.org/3/library/functions.html',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    compilerLanguageId: 'javascript',
    visualizerSupported: true,
    description:
      'Quick reference for ECMAScript standard built-in objects, Array methods, String methods, Object, JSON, and Math.',
    categories: ['Built-in Objects', 'Array Methods', 'String Methods', 'Object & JSON', 'Math'],
    popularSlugs: ['console-log', 'map', 'filter', 'json-stringify', 'object-keys'],
    officialDocsLabel: 'MDN JavaScript Reference',
    officialDocsUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference',
  },
  {
    id: 'c',
    name: 'C',
    compilerLanguageId: 'c',
    visualizerSupported: false,
    description:
      'Quick reference for C standard library I/O (<stdio.h>), string functions (<string.h>), dynamic memory (<stdlib.h>), and operators.',
    categories: ['Input/Output', 'String Functions', 'Memory Management', 'Operators'],
    popularSlugs: ['printf', 'scanf', 'malloc', 'strlen', 'fopen'],
    officialDocsLabel: 'cppreference C Library',
    officialDocsUrl: 'https://en.cppreference.com/w/c/header',
  },
  {
    id: 'cpp',
    name: 'C++',
    compilerLanguageId: 'cpp',
    visualizerSupported: false,
    description:
      'Quick reference for C++ I/O streams, std::string, STL containers (vector, map, set, stack, queue), and algorithms.',
    categories: ['Input/Output', 'Strings', 'Containers', 'Algorithms'],
    popularSlugs: ['cout', 'vector', 'sort', 'map', 'string'],
    officialDocsLabel: 'cppreference C++',
    officialDocsUrl: 'https://en.cppreference.com/w/cpp',
  },
  {
    id: 'java',
    name: 'Java',
    compilerLanguageId: 'java',
    visualizerSupported: false,
    description:
      'Quick reference for Java standard I/O, String methods, Math & Arrays utilities, ArrayList, HashMap, and HashSet.',
    categories: ['Input/Output', 'String Methods', 'Utility Classes', 'Collections'],
    popularSlugs: ['println', 'scanner', 'string-length', 'arraylist', 'hashmap'],
    officialDocsLabel: 'Oracle Java API Docs',
    officialDocsUrl: 'https://docs.oracle.com/en/java/javase/17/docs/api/index.html',
  },
];
