import { z } from 'zod';

export const TUTOR_MODES = [
  'beginner',
  'concept',
  'debugging',
  'interview',
  'code_review',
  'hint',
  'sql',
] as const;

export type TutorMode = (typeof TUTOR_MODES)[number];

export const AI_CONTEXT_SOURCE_TYPES = [
  'tutorial',
  'reference',
  'practice',
  'project',
  'pro_course',
  'compiler',
  'sql',
  'general',
] as const;

export type AiContextSourceType = (typeof AI_CONTEXT_SOURCE_TYPES)[number];

export const AiContextAttachmentSchema = z.object({
  sourceType: z.enum(AI_CONTEXT_SOURCE_TYPES),
  title: z.string().trim().min(1).max(160),
  language: z.string().trim().max(40).optional(),
  slug: z.string().trim().max(120).optional(),
  code: z.string().max(8000).optional(),
  compilerOutput: z.string().max(3000).optional(),
});

export type AiContextAttachment = z.infer<typeof AiContextAttachmentSchema>;

export interface AiConversationSummary {
  id: string;
  title: string;
  mode: TutorMode;
  provider: string | null;
  model: string | null;
  contextTitle: string | null;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AiMessageRecord {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  contextMetadata?: AiContextAttachment | null;
  inputTokens?: number | null;
  outputTokens?: number | null;
  createdAt: string;
}

export const CreateConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  mode: z.enum(TUTOR_MODES).default('concept'),
  context: AiContextAttachmentSchema.optional(),
});

export const UpdateConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  mode: z.enum(TUTOR_MODES).optional(),
});

export const TutorChatSchema = z.object({
  conversationId: z.string().trim().min(1).max(120).optional(),
  message: z.string().trim().min(1).max(4000),
  mode: z.enum(TUTOR_MODES).default('concept'),
  context: AiContextAttachmentSchema.optional(),
});

export const TutorRegenerateSchema = z.object({
  conversationId: z.string().trim().min(1).max(120),
});

// ============================================================================
// SensAI Contracts
// ============================================================================

export type SkillCategory =
  | 'Programming Fundamentals'
  | 'Data Structures'
  | 'Algorithms'
  | 'Database'
  | 'Web Development'
  | 'Software Engineering';

export type SkillStatus =
  | 'NOT_STARTED'
  | 'BEGINNER'
  | 'DEVELOPING'
  | 'PROFICIENT'
  | 'STRONG';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SkillScoreRecord {
  skillId: string;
  name: string;
  category: SkillCategory;
  score: number; // 0-100
  status: SkillStatus;
  confidence: ConfidenceLevel;
  evidenceCount: number;
  explanation: string;
}

export interface SensaiLearnerSummary {
  tutorialsCompleted: number;
  proLessonsCompleted: number;
  challengesAttempted: number;
  challengesSolved: number;
  assessmentsPassed: number;
  projectsStarted: number;
  projectsCompleted: number;
  totalXp: number;
  currentLevel: number;
  currentStreak: number;
}

export interface SensaiRecommendation {
  id: string;
  title: string;
  reason: string;
  itemType: 'tutorial' | 'reference' | 'challenge' | 'course' | 'project' | 'ai_tutor';
  skillId: string;
  skillName: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes?: number;
  href: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  requiresPro: boolean;
}

export interface SensaiAssessmentQuestionPublic {
  id: string;
  skillId: string;
  language: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
  options: string[];
}

export interface SensaiAssessmentResult {
  id: string;
  language: string;
  experienceLevel: string;
  goal: string;
  overallScore: number;
  estimatedLevel: SkillStatus;
  strengths: string[];
  weaknesses: string[];
  topicBreakdown: Array<{
    skillId: string;
    skillName: string;
    correct: number;
    total: number;
    percentage: number;
  }>;
  disclaimer: string;
  createdAt: string;
}

export interface SensaiRoadmapItem {
  id: string;
  stage: number;
  title: string;
  itemType: 'tutorial' | 'course' | 'challenge' | 'project';
  href: string;
  estimatedMinutes: number;
  completed: boolean;
  requiresPro: boolean;
}

export interface SensaiRoadmap {
  id: string;
  goal: string;
  version: number;
  totalEstimatedHours: number;
  completedCount: number;
  totalCount: number;
  items: SensaiRoadmapItem[];
  createdAt: string;
  updatedAt: string;
}

export interface SensaiInsightReport {
  deterministicSummary: string;
  strengths: string[];
  focusAreas: string[];
  aiExplanation: string | null;
  aiAvailable: boolean;
  disclaimer: string;
}

export const SensaiAssessmentStartSchema = z.object({
  language: z.string().trim().min(1).max(40).default('python'),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  goal: z.string().trim().min(2).max(120).default('Python Developer'),
  weeklyHours: z.number().int().min(1).max(60).default(5),
});

export const SensaiAssessmentSubmitSchema = z.object({
  assessmentId: z.string().trim().min(1).max(120),
  answers: z.record(z.string(), z.number().int().min(0).max(10)),
});

export const SensaiRoadmapCreateSchema = z.object({
  goal: z.string().trim().min(2).max(120),
});

export const SensaiRoadmapUpdateSchema = z.object({
  itemId: z.string().trim().min(1).max(120),
  completed: z.boolean(),
});

// ============================================================================
// AI Lab Contracts
// ============================================================================

export const AI_LAB_ACTIONS = [
  'generate',
  'explain',
  'debug',
  'refactor',
  'optimize',
  'tests',
  'convert',
  'docs',
  'review',
  'fix_error',
] as const;

export type AiLabAction = (typeof AI_LAB_ACTIONS)[number];

export interface AiLabSessionRecord {
  id: string;
  title: string;
  language: string;
  sourceCode: string;
  lastAction: AiLabAction | null;
  provider: string | null;
  model: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiLabActionResult {
  action: AiLabAction;
  explanation: string;
  proposedCode: string | null;
  targetLanguage?: string;
  provider: string;
  model: string;
  hasDiff: boolean;
}

export const AiLabSessionCreateSchema = z.object({
  title: z.string().trim().min(1).max(120).default('Untitled AI Lab Session'),
  language: z.string().trim().min(1).max(40).default('python'),
  sourceCode: z.string().max(25000).default(''),
});

export const AiLabSessionUpdateSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  language: z.string().trim().min(1).max(40).optional(),
  sourceCode: z.string().max(25000).optional(),
});

export const AiLabActionSchema = z.object({
  sessionId: z.string().trim().min(1).max(120).optional(),
  action: z.enum(AI_LAB_ACTIONS),
  language: z.string().trim().min(1).max(40),
  sourceCode: z.string().max(25000),
  prompt: z.string().trim().max(4000).optional(),
  compilerOutput: z.string().max(5000).optional(),
  targetLanguage: z.string().trim().max(40).optional(),
  explanationLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
});
