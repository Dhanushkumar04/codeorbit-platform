import { z } from 'zod';
import { LanguageId } from './languages';
import { LanguageIdSchema } from './schemas';
import { AccessLevel } from './pro';

export type ProblemDifficulty = 'Easy' | 'Medium' | 'Hard';

export const PROBLEM_TOPICS = [
  'Arrays',
  'Strings',
  'Hash Maps',
  'Sorting',
  'Searching',
  'Two Pointers',
  'Sliding Window',
  'Recursion',
  'Backtracking',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Binary Trees',
  'Binary Search Trees',
  'Heaps',
  'Graphs',
  'Dynamic Programming',
  'Greedy Algorithms',
  'Mathematics',
  'Bit Manipulation',
] as const;

export type ProblemTopic = (typeof PROBLEM_TOPICS)[number];

export type ExecutionContractMode = 'STDIN_STDOUT' | 'FUNCTION';

export type ComparisonMode = 'EXACT' | 'TRIM_TRAILING' | 'NUMERIC_TOLERANCE';

export type NormalizedVerdict =
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'COMPILATION_ERROR'
  | 'RUNTIME_ERROR'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR'
  | 'PENDING';

export interface ProblemExample {
  id: string;
  input: string;
  output: string;
  explanation: string;
}

export interface ProblemTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden: boolean;
  comparisonMode: ComparisonMode;
  numericTolerance?: number;
  order: number;
}

export interface ProblemFunctionSpec {
  functionName: string;
  paramTypes: ('int' | 'float' | 'string' | 'bool' | 'int[]' | 'string[]')[];
  returnType: 'int' | 'float' | 'string' | 'bool' | 'int[]' | 'string[]';
}

export interface CodingProblem {
  id: string;
  number: number;
  slug: string;
  title: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: ProblemExample[];
  difficulty: ProblemDifficulty;
  topics: ProblemTopic[];
  estimatedMinutes: number;
  executionMode: ExecutionContractMode;
  functionSpec?: ProblemFunctionSpec;
  supportedLanguages: LanguageId[];
  starterCode: Partial<Record<LanguageId, string>>;
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  hints: string[];
  editorial: string;
  editorialAccess: 'FREE' | 'PRO';
  testCases: ProblemTestCase[];
  relatedSlugs: string[];
  relatedCourseSlug?: string;
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
  createdAt: string;
}

export interface ProblemCatalogItem {
  id: string;
  number: number;
  slug: string;
  title: string;
  difficulty: ProblemDifficulty;
  topics: ProblemTopic[];
  estimatedMinutes: number;
  executionMode: ExecutionContractMode;
  supportedLanguages: LanguageId[];
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  effectiveAccess: AccessLevel;
  editorialAccess: 'FREE' | 'PRO';
  hasEditorial: boolean;
  createdAt: string;
}

export interface SanitizedProblemDetail {
  id: string;
  number: number;
  slug: string;
  title: string;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: ProblemExample[];
  difficulty: ProblemDifficulty;
  topics: ProblemTopic[];
  estimatedMinutes: number;
  executionMode: ExecutionContractMode;
  functionSpec?: ProblemFunctionSpec;
  supportedLanguages: LanguageId[];
  starterCode: Partial<Record<LanguageId, string>>;
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  effectiveAccess: AccessLevel;
  hints: string[];
  editorial: string | null;
  editorialLocked: boolean;
  visibleTestCount: number;
  hiddenTestCount: number;
  relatedSlugs: string[];
  relatedCourseSlug?: string;
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
}

export interface SanitizedTestCaseResult {
  testCaseId: string;
  order: number;
  isHidden: boolean;
  passed: boolean;
  statusLabel: string;
  executionTimeMs: number | null;
  memoryKb: number | null;
  /** Only populated for visible (non-hidden) test cases */
  inputPreview?: string;
  expectedPreview?: string;
  actualPreview?: string;
  errorMessage?: string;
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemSlug: string;
  problemTitle: string;
  language: LanguageId;
  sourceCode: string;
  verdict: NormalizedVerdict;
  passedTestCount: number;
  totalTestCount: number;
  executionTimeMs: number | null;
  memoryKb: number | null;
  testResults: SanitizedTestCaseResult[];
  createdAt: string;
}

export interface TopicSummary {
  slug: string;
  name: ProblemTopic;
  description: string;
  totalProblems: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  solvedCount: number;
  progressPercentage: number;
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
}

export interface PracticeProgressSummary {
  totalProblems: number;
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  bookmarkedProblemIds: string[];
  solvedCount: number;
  attemptedCount: number;
  easySolved: number;
  easyTotal: number;
  mediumSolved: number;
  mediumTotal: number;
  hardSolved: number;
  hardTotal: number;
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
}

// ============================================================================
// ASSESSMENTS & QUIZZES
// ============================================================================

export type AssessmentType = 'MCQ' | 'CODING' | 'MIXED';
export type AssessmentStatus = 'PUBLISHED' | 'UPCOMING';
export type AttemptStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';

export interface AssessmentOption {
  id: string;
  text: string;
}

export interface AssessmentQuestion {
  id: string;
  type: 'MCQ' | 'CODING';
  title: string;
  prompt: string;
  marks: number;
  order: number;
  options?: AssessmentOption[];
  correctOptionId?: string;
  explanation?: string;
  /** For CODING questions in MIXED/CODING assessments */
  problemSlug?: string;
}

export interface AssessmentQuestionPublic {
  id: string;
  type: 'MCQ' | 'CODING';
  title: string;
  prompt: string;
  marks: number;
  order: number;
  options?: AssessmentOption[];
  problemSlug?: string;
}

export interface AssessmentDefinition {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: ProblemDifficulty;
  durationMinutes: number;
  topics: string[];
  assessmentType: AssessmentType;
  accessLevel: 'FREE' | 'PRO';
  passPercentage: number;
  status: AssessmentStatus;
  questions: AssessmentQuestion[];
}

export interface AssessmentCatalogItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: ProblemDifficulty;
  durationMinutes: number;
  questionCount: number;
  topics: string[];
  assessmentType: AssessmentType;
  accessLevel: 'FREE' | 'PRO';
  effectiveAccess: AccessLevel;
  passPercentage: number;
  status: AssessmentStatus;
}

export interface AssessmentAnswerRecord {
  questionId: string;
  selectedOptionId?: string | null;
  markedForReview: boolean;
  codeSubmission?: string | null;
  codeLanguage?: LanguageId | null;
  codingVerdict?: NormalizedVerdict | null;
  codingPassedCount?: number;
  codingTotalCount?: number;
}

export interface AssessmentAttemptPublic {
  id: string;
  assessmentId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  status: AttemptStatus;
  startedAt: string;
  deadlineAt: string;
  submittedAt: string | null;
  remainingSeconds: number;
  answers: Record<string, AssessmentAnswerRecord>;
}

export interface AssessmentQuestionReview {
  questionId: string;
  title: string;
  type: 'MCQ' | 'CODING';
  marks: number;
  earnedMarks: number;
  isCorrect: boolean;
  selectedOptionId?: string | null;
  correctOptionId?: string | null;
  explanation?: string;
  codingVerdict?: NormalizedVerdict | null;
}

export interface AssessmentResultDetail {
  attemptId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  status: AttemptStatus;
  score: number;
  maxScore: number;
  percentage: number;
  passPercentage: number;
  passed: boolean;
  correctCount: number;
  totalQuestions: number;
  timeUsedSeconds: number;
  startedAt: string;
  submittedAt: string;
  questionReviews: AssessmentQuestionReview[];
  improvementAreas: string[];
}

// ============================================================================
// ZOD REQUEST SCHEMAS
// ============================================================================

export const PracticeProblemsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  difficulty: z.enum(['all', 'Easy', 'Medium', 'Hard']).optional(),
  topic: z.string().trim().max(60).optional(),
  language: z.string().trim().max(30).optional(),
  status: z.enum(['all', 'solved', 'attempted', 'unsolved', 'bookmarked']).optional(),
  access: z.enum(['all', 'FREE', 'PRO_PREVIEW', 'PRO']).optional(),
  mode: z.enum(['all', 'STDIN_STDOUT', 'FUNCTION']).optional(),
  sort: z.enum(['recommended', 'difficulty', 'id', 'recent', 'status']).optional(),
});

export const PracticeRunSchema = z.object({
  problemSlug: z.string().trim().min(1).max(120),
  language: LanguageIdSchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(100_000, 'Source code exceeds 100KB limit'),
  customInput: z.string().max(32_768).optional().default(''),
});

export const PracticeSubmitSchema = z.object({
  problemSlug: z.string().trim().min(1).max(120),
  language: LanguageIdSchema,
  sourceCode: z
    .string()
    .min(1, 'Source code cannot be empty')
    .max(100_000, 'Source code exceeds 100KB limit'),
});

export const BookmarkMutationSchema = z.object({
  problemId: z.string().trim().min(1).max(60),
});

export const SaveAssessmentAnswerSchema = z.object({
  questionId: z.string().trim().min(1).max(80),
  selectedOptionId: z.string().trim().max(80).nullable().optional(),
  markedForReview: z.boolean().optional(),
  codeSubmission: z.string().max(100_000).nullable().optional(),
  codeLanguage: LanguageIdSchema.nullable().optional(),
});

export type PracticeProblemsQuery = z.infer<typeof PracticeProblemsQuerySchema>;
export type PracticeRunRequest = z.infer<typeof PracticeRunSchema>;
export type PracticeSubmitRequest = z.infer<typeof PracticeSubmitSchema>;
export type SaveAssessmentAnswerRequest = z.infer<typeof SaveAssessmentAnswerSchema>;
