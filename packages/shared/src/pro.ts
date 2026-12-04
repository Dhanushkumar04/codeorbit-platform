import { z } from 'zod';
import { LanguageId } from './languages';

export type AccessLevel =
  | 'FREE'
  | 'PRO_PREVIEW'
  | 'PRO_DEMO_ACCESS'
  | 'PRO_LOCKED';

export type CourseCategory =
  | 'Programming Fundamentals'
  | 'Web Development'
  | 'Data Structures and Algorithms'
  | 'Backend Development'
  | 'Frontend Development'
  | 'Database Development'
  | 'Data Analysis'
  | 'Software Development';

export type DifficultyLevel =
  | 'Beginner'
  | 'Intermediate'
  | 'Advanced'
  | 'Beginner to Advanced';

export type DurationBucket = 'all' | 'short' | 'medium' | 'long';

export type CourseContentStatus = 'COMPLETE' | 'PREVIEW_ONLY';

export type LessonType = 'TEXT' | 'INTERACTIVE' | 'SQL_LAB' | 'WEB_LAB';

export interface CourseCodeExample {
  id: string;
  title: string;
  language: LanguageId | 'sql' | 'html';
  code: string;
  expectedOutput: string;
  executable: boolean;
  stdin?: string;
}

export interface CourseLessonSection {
  id: string;
  heading: string;
  paragraphs: string[];
  syntax?: string;
  codeBlock?: {
    language: string;
    code: string;
  };
  expectedOutput?: string;
  note?: string;
  commonMistake?: string;
  example?: CourseCodeExample;
}

export interface CourseLessonExercise {
  prompt: string;
  hint: string;
  starterCode: string;
  expectedOutput: string;
  language: LanguageId | 'sql' | 'html';
  executable: boolean;
}

export interface CourseLesson {
  id: string;
  courseId: string;
  moduleId: string;
  slug: string;
  title: string;
  introduction: string;
  lessonType: LessonType;
  estimatedMinutes: number;
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  previewEnabled: boolean;
  order: number;
  learningObjectives: string[];
  sections: CourseLessonSection[];
  practicalExample?: CourseCodeExample;
  exercise?: CourseLessonExercise;
  summary: string[];
  relatedTutorialHref?: string;
}

export interface CourseLessonSummary {
  id: string;
  courseId: string;
  moduleId: string;
  slug: string;
  title: string;
  lessonType: LessonType;
  estimatedMinutes: number;
  accessLevel: 'FREE' | 'PRO_PREVIEW' | 'PRO';
  previewEnabled: boolean;
  order: number;
  effectiveAccess: AccessLevel;
}

export interface CourseModule {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  language: string;
  compilerLanguageId?: LanguageId;
  category: CourseCategory;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  skills: string[];
  learningOutcomes: string[];
  prerequisites: string[];
  accessLevel: 'FREE' | 'PRO';
  previewEnabled: boolean;
  featured: boolean;
  recommended: boolean;
  contentStatus: CourseContentStatus;
  relatedTutorialHref?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseCatalogItem extends Course {
  moduleCount: number;
  lessonCount: number;
  previewLessonCount: number;
  effectiveAccess: AccessLevel;
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  category: CourseCategory;
  estimatedHours: number;
  skills: string[];
  technologies: string[];
  learningObjectives: string[];
  intendedAudience: string[];
  prerequisites: string[];
  featured: boolean;
  status: 'PUBLISHED' | 'PARTIAL';
  createdAt: string;
  updatedAt: string;
}

export interface LearningPathCourse {
  id: string;
  learningPathId: string;
  courseId: string;
  order: number;
}

export interface LearningPathCatalogItem extends LearningPath {
  courseCount: number;
  totalLessonCount: number;
  completeCourseCount: number;
  courseTitlesPreview: string[];
  effectiveAccess: AccessLevel;
}

export interface EntitlementDecision {
  allowed: boolean;
  accessLevel: AccessLevel;
  reason: string;
  requiresPro: boolean;
  demoModeActive: boolean;
}

export interface CourseProgressRecord {
  id: string;
  ownerId: string;
  courseId: string;
  completedLessonIds: string[];
  lastAccessedLessonId: string | null;
  lastAccessedLessonSlug: string | null;
  progressPercentage: number;
  startedAt: string;
  lastAccessedAt: string;
  completedAt: string | null;
}

export interface LearningPathProgressSummary {
  learningPathId: string;
  completedCourseIds: string[];
  completedLessonCount: number;
  totalLessonCount: number;
  progressPercentage: number;
  nextRecommendedCourseSlug: string | null;
  lastAccessedAt: string | null;
}

export const ProPathsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  language: z.string().trim().max(40).optional(),
  difficulty: z.string().trim().max(40).optional(),
  category: z.string().trim().max(60).optional(),
  duration: z.enum(['all', 'short', 'medium', 'long']).optional(),
  sort: z.enum(['recommended', 'beginner', 'duration']).optional(),
});

export const ProCoursesQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  language: z.string().trim().max(40).optional(),
  difficulty: z.string().trim().max(40).optional(),
  category: z.string().trim().max(60).optional(),
  duration: z.enum(['all', 'short', 'medium', 'long']).optional(),
  availability: z.enum(['all', 'complete', 'preview']).optional(),
  sort: z.enum(['relevance', 'duration', 'title']).optional(),
});

export const ProProgressMutationSchema = z.object({
  action: z.enum(['start', 'visit', 'complete', 'uncomplete']),
  courseId: z.string().trim().min(1).max(100),
  lessonId: z.string().trim().min(1).max(120).optional(),
  lessonSlug: z.string().trim().min(1).max(120).optional(),
});

export type ProPathsQuery = z.infer<typeof ProPathsQuerySchema>;
export type ProCoursesQuery = z.infer<typeof ProCoursesQuerySchema>;
export type ProProgressMutation = z.infer<typeof ProProgressMutationSchema>;
