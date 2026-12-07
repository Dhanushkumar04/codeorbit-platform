import { SensaiAssessmentQuestionPublic, SkillCategory } from '@codeorbit/shared';

export interface SkillDefinition {
  id: string;
  name: string;
  category: SkillCategory;
  tutorialHref: string;
  referenceHref: string;
  practiceHref: string;
}

export const SKILL_TAXONOMY: SkillDefinition[] = [
  { id: 'variables-types', name: 'Variables & Data Types', category: 'Programming Fundamentals', tutorialHref: '/learn/python', referenceHref: '/reference/python', practiceHref: '/practice' },
  { id: 'conditions-loops', name: 'Conditions & Loops', category: 'Programming Fundamentals', tutorialHref: '/learn/python', referenceHref: '/reference/python', practiceHref: '/practice' },
  { id: 'functions-recursion', name: 'Functions & Recursion', category: 'Programming Fundamentals', tutorialHref: '/learn/python', referenceHref: '/reference/python', practiceHref: '/practice' },
  { id: 'arrays-strings', name: 'Arrays & Strings', category: 'Data Structures', tutorialHref: '/learn/javascript', referenceHref: '/reference/javascript', practiceHref: '/practice' },
  { id: 'stacks-queues', name: 'Stacks & Queues', category: 'Data Structures', tutorialHref: '/learn/cpp', referenceHref: '/reference/cpp', practiceHref: '/practice' },
  { id: 'hash-maps', name: 'Hash Maps & Sets', category: 'Data Structures', tutorialHref: '/learn/python', referenceHref: '/reference/python', practiceHref: '/practice' },
  { id: 'trees-graphs', name: 'Trees & Graphs', category: 'Data Structures', tutorialHref: '/learn/java', referenceHref: '/reference/java', practiceHref: '/practice' },
  { id: 'searching-sorting', name: 'Searching & Sorting', category: 'Algorithms', tutorialHref: '/learn/python', referenceHref: '/reference/python', practiceHref: '/practice' },
  { id: 'two-pointers', name: 'Two Pointers & Sliding Window', category: 'Algorithms', tutorialHref: '/learn/javascript', referenceHref: '/reference/javascript', practiceHref: '/practice' },
  { id: 'dynamic-programming', name: 'Dynamic Programming', category: 'Algorithms', tutorialHref: '/learn/cpp', referenceHref: '/reference/cpp', practiceHref: '/practice' },
  { id: 'sql-basics', name: 'SQL Queries & Filtering', category: 'Database', tutorialHref: '/sql', referenceHref: '/sql', practiceHref: '/sql' },
  { id: 'sql-joins-agg', name: 'Joins & Aggregations', category: 'Database', tutorialHref: '/sql', referenceHref: '/sql', practiceHref: '/sql' },
  { id: 'html-css', name: 'HTML5 & CSS3', category: 'Web Development', tutorialHref: '/playground/web', referenceHref: '/reference/javascript', practiceHref: '/projects/personal-portfolio-website' },
  { id: 'javascript-dom', name: 'JavaScript & DOM', category: 'Web Development', tutorialHref: '/learn/javascript', referenceHref: '/reference/javascript', practiceHref: '/projects/calculator-application' },
  { id: 'apis-backend', name: 'APIs & Backend', category: 'Web Development', tutorialHref: '/pro/courses', referenceHref: '/reference/javascript', practiceHref: '/projects/url-shortener-service' },
  { id: 'debugging-testing', name: 'Debugging & Testing', category: 'Software Engineering', tutorialHref: '/visualizer', referenceHref: '/reference/python', practiceHref: '/ai-lab' },
];

export interface InternalAssessmentQuestion extends SensaiAssessmentQuestionPublic {
  correctIndex: number;
}

export const SENSAI_ASSESSMENT_BANK: InternalAssessmentQuestion[] = [
  {
    id: 'sq-1',
    skillId: 'variables-types',
    language: 'python',
    difficulty: 'Beginner',
    prompt: 'Which Python data type is immutable?',
    options: ['list', 'dict', 'tuple', 'set'],
    correctIndex: 2,
  },
  {
    id: 'sq-2',
    skillId: 'conditions-loops',
    language: 'python',
    difficulty: 'Beginner',
    prompt: 'What does `range(1, 5)` produce in Python?',
    options: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4', '2, 3, 4, 5'],
    correctIndex: 1,
  },
  {
    id: 'sq-3',
    skillId: 'functions-recursion',
    language: 'python',
    difficulty: 'Intermediate',
    prompt: 'Every valid recursive function must define:',
    options: ['A global variable', 'A base case', 'A while loop', 'A class'],
    correctIndex: 1,
  },
  {
    id: 'sq-4',
    skillId: 'hash-maps',
    language: 'python',
    difficulty: 'Intermediate',
    prompt: 'What is the average time complexity of a dictionary key lookup in Python?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 0,
  },
  {
    id: 'sq-5',
    skillId: 'searching-sorting',
    language: 'python',
    difficulty: 'Intermediate',
    prompt: 'Binary search requires the input array to be:',
    options: ['Unique', 'Sorted', 'Even-length', 'Non-negative'],
    correctIndex: 1,
  },
  {
    id: 'sq-6',
    skillId: 'sql-joins-agg',
    language: 'sql',
    difficulty: 'Intermediate',
    prompt: 'Which SQL clause filters grouped aggregate results?',
    options: ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'],
    correctIndex: 2,
  },
];

export function toPublicQuestion(q: InternalAssessmentQuestion): SensaiAssessmentQuestionPublic {
  return {
    id: q.id,
    skillId: q.skillId,
    language: q.language,
    difficulty: q.difficulty,
    prompt: q.prompt,
    options: q.options,
  };
}
