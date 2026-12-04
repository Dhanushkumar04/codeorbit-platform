import { z } from 'zod';
import { AccessLevel } from './pro';

// ============================================================================
// GUIDED PROJECTS
// ============================================================================

export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type ProjectCategory =
  | 'Web Development'
  | 'Python Development'
  | 'Data Analysis'
  | 'Database Applications'
  | 'Java Development'
  | 'C/C++ Programming'
  | 'JavaScript Development'
  | 'Full Stack Development'
  | 'Automation'
  | 'Problem Solving';

export type ProjectReviewStatus =
  | 'NOT_SUBMITTED'
  | 'SUBMITTED'
  | 'NEEDS_REVISION'
  | 'APPROVED'
  | 'COMPLETED';

export type MilestoneVerificationType = 'WORKSPACE_CHECK' | 'SELF_REPORTED';

export interface ProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description: string;
  instructions: string;
  acceptanceCriteria: string[];
  estimatedMinutes: number;
  order: number;
  verificationType: MilestoneVerificationType;
  requiredFiles?: string[];
  requiredSnippets?: Record<string, string[]>;
}

export interface GuidedProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  overview: string;
  category: ProjectCategory;
  difficulty: ProjectDifficulty;
  language: string;
  technologies: string[];
  estimatedHours: number;
  prerequisites: string[];
  learningOutcomes: string[];
  instructions: string[];
  completionCriteria: string[];
  bonusChallenges: string[];
  accessLevel: 'FREE' | 'PRO';
  published: boolean;
  starterFiles: Record<string, string>;
  starterFolders: string[];
  requiredSubmissionFiles: string[];
  milestones: ProjectMilestone[];
  relatedTutorialHref?: string;
  relatedReferenceHref?: string;
  relatedPracticeSlug?: string;
}

export interface GuidedProjectCatalogItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ProjectCategory;
  difficulty: ProjectDifficulty;
  language: string;
  technologies: string[];
  estimatedHours: number;
  prerequisites: string[];
  milestoneCount: number;
  accessLevel: 'FREE' | 'PRO';
  effectiveAccess: AccessLevel;
  published: boolean;
  startCount: number;
}

export interface ProjectUserProgress {
  projectId: string;
  workspaceProjectId: string | null;
  completedMilestoneIds: string[];
  currentMilestoneId: string | null;
  reviewStatus: ProjectReviewStatus;
  progressPercentage: number;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface ProjectCheckResult {
  passed: boolean;
  checks: Array<{
    label: string;
    passed: boolean;
    detail: string;
  }>;
  mode: 'AUTOMATED_CHECKS' | 'SELF_REPORTED';
}

export interface ProjectSubmissionRecord {
  id: string;
  projectId: string;
  workspaceProjectId: string;
  description: string;
  previewUrl: string | null;
  reviewStatus: ProjectReviewStatus;
  checkResult: ProjectCheckResult;
  submittedAt: string;
}

// ============================================================================
// GAMIFICATION, XP & STREAKS
// ============================================================================

export type XpActivityType =
  | 'TUTORIAL_LESSON'
  | 'CODING_CHALLENGE'
  | 'ASSESSMENT'
  | 'PROJECT_MILESTONE'
  | 'PROJECT_COMPLETE'
  | 'COURSE_COMPLETE'
  | 'LEARNING_PATH_COMPLETE'
  | 'ACHIEVEMENT_UNLOCK';

export interface XpTransaction {
  id: string;
  activityType: XpActivityType;
  activityId: string;
  xpAmount: number;
  description: string;
  createdAt: string;
}

export interface LevelInfo {
  level: number;
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  xpIntoCurrentLevel: number;
  xpNeededForNextLevel: number;
  progressPercentage: number;
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  timezone: string;
  activeDays: string[];
}

export interface GamificationProfile {
  level: LevelInfo;
  streak: StreakInfo;
  recentTransactions: XpTransaction[];
  unlockedAchievementCount: number;
  totalAchievementCount: number;
}

export interface NewlyAwardedReward {
  xpAwarded: number;
  newTotalXp: number;
  leveledUp: boolean;
  newLevel: number;
  unlockedAchievements: Array<{
    id: string;
    name: string;
    xpReward: number;
  }>;
}

// ============================================================================
// ACHIEVEMENTS
// ============================================================================

export type AchievementCategory =
  | 'Getting Started'
  | 'Consistency'
  | 'Programming'
  | 'Problem Solving'
  | 'Project Development'
  | 'Learning';

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  criteriaDescription: string;
  targetCount: number;
  xpReward: number;
  hidden: boolean;
}

export interface AchievementWithStatus extends AchievementDefinition {
  unlocked: boolean;
  unlockedAt: string | null;
  currentProgress: number;
}

// ============================================================================
// CERTIFICATES
// ============================================================================

export type CertificateType =
  | 'COURSE_COMPLETION'
  | 'PATH_COMPLETION'
  | 'PROJECT_COMPLETION'
  | 'ASSESSMENT_PASS';

export type CertificateStatus = 'ISSUED' | 'REVOKED';

export interface CertificateRecord {
  id: string;
  verificationCode: string;
  recipientDisplayName: string;
  title: string;
  certificateType: CertificateType;
  targetId: string;
  completionDate: string;
  issuedAt: string;
  issuerName: 'CodeOrbit';
  status: CertificateStatus;
  verificationUrl: string;
}

export interface CertificateEligibilityItem {
  certificateType: CertificateType;
  targetId: string;
  title: string;
  eligible: boolean;
  alreadyIssuedCertificateId: string | null;
  reason: string;
}

export interface PublicCertificateVerification {
  valid: boolean;
  status: CertificateStatus | 'NOT_FOUND';
  certificateId?: string;
  verificationCode?: string;
  recipientDisplayName?: string;
  title?: string;
  certificateType?: CertificateType;
  completionDate?: string;
  issuedAt?: string;
  issuerName?: 'CodeOrbit';
  disclaimer?: string;
}

// ============================================================================
// ZOD SCHEMAS
// ============================================================================

export const ProjectsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  language: z.string().trim().max(40).optional(),
  difficulty: z.enum(['all', 'Beginner', 'Intermediate', 'Advanced']).optional(),
  category: z.string().trim().max(60).optional(),
  duration: z.enum(['all', 'short', 'medium', 'long']).optional(),
  sort: z.enum(['recommended', 'difficulty', 'popularity', 'duration']).optional(),
});

export const SubmitProjectSchema = z.object({
  description: z
    .string()
    .trim()
    .min(10, 'Please describe your implementation (at least 10 characters).')
    .max(2000),
  previewUrl: z
    .string()
    .trim()
    .url('Invalid preview URL')
    .max(300)
    .optional()
    .or(z.literal('')),
});

export const IssueCertificateSchema = z.object({
  certificateType: z.enum([
    'COURSE_COMPLETION',
    'PATH_COMPLETION',
    'PROJECT_COMPLETION',
    'ASSESSMENT_PASS',
  ]),
  targetId: z.string().trim().min(1).max(120),
  recipientDisplayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters.')
    .max(80, 'Display name cannot exceed 80 characters.')
    .regex(
      /^[a-zA-Z0-9 .,'-]+$/,
      'Display name may contain letters, numbers, spaces, and basic punctuation.'
    ),
});

export const StreakTimezoneSchema = z.object({
  timezone: z.string().trim().min(1).max(64),
});
