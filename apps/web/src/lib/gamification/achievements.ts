import crypto from 'node:crypto';
import {
  AchievementDefinition,
  AchievementWithStatus,
} from '@codeorbit/shared';
import {
  getPracticeProgressForOwner,
  listSubmissionsForOwner,
  hashPracticeOwner,
} from '@/lib/practice/practiceStore';
import { listAssessmentAttemptsForOwner } from '@/lib/assessments/assessmentStore';
import { getAllCourseProgressForOwner } from '@/lib/pro/progressStore';
import { getCourseById, getLearningPaths } from '@/lib/pro/content';
import { getPhase12Db } from '@/lib/phase12/db';
import { getStreakForOwner } from './streaks';
import { awardXpTransaction } from './xpAndLevels';

export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  // Getting Started
  {
    id: 'ach-first-steps',
    name: 'First Steps',
    description: 'Complete your first PRO course lesson.',
    icon: 'BookOpen',
    category: 'Getting Started',
    criteriaDescription: 'Complete 1 lesson in any PRO course.',
    targetCount: 1,
    xpReward: 15,
    hidden: false,
  },
  {
    id: 'ach-hello-world',
    name: 'Hello World',
    description: 'Submit your first coding challenge solution.',
    icon: 'Terminal',
    category: 'Getting Started',
    criteriaDescription: 'Record 1 coding challenge submission.',
    targetCount: 1,
    xpReward: 15,
    hidden: false,
  },
  {
    id: 'ach-first-challenge',
    name: 'First Challenge',
    description: 'Solve your first coding challenge with an Accepted verdict.',
    icon: 'CheckCircle2',
    category: 'Getting Started',
    criteriaDescription: 'Solve 1 coding challenge.',
    targetCount: 1,
    xpReward: 25,
    hidden: false,
  },
  {
    id: 'ach-project-starter',
    name: 'Project Starter',
    description: 'Start your first guided programming project.',
    icon: 'FolderGit2',
    category: 'Getting Started',
    criteriaDescription: 'Start 1 guided project.',
    targetCount: 1,
    xpReward: 20,
    hidden: false,
  },

  // Consistency
  {
    id: 'ach-streak-3',
    name: 'Three-Day Streak',
    description: 'Complete eligible learning activities on 3 consecutive days.',
    icon: 'Flame',
    category: 'Consistency',
    criteriaDescription: 'Reach a 3-day learning streak.',
    targetCount: 3,
    xpReward: 30,
    hidden: false,
  },
  {
    id: 'ach-streak-7',
    name: 'Seven-Day Streak',
    description: 'Maintain a 7-day learning streak.',
    icon: 'Flame',
    category: 'Consistency',
    criteriaDescription: 'Reach a 7-day learning streak.',
    targetCount: 7,
    xpReward: 60,
    hidden: false,
  },
  {
    id: 'ach-streak-14',
    name: 'Fourteen-Day Streak',
    description: 'Maintain a 14-day learning streak.',
    icon: 'Flame',
    category: 'Consistency',
    criteriaDescription: 'Reach a 14-day learning streak.',
    targetCount: 14,
    xpReward: 120,
    hidden: false,
  },
  {
    id: 'ach-streak-30',
    name: 'Thirty-Day Streak',
    description: 'Maintain a 30-day learning streak.',
    icon: 'Flame',
    category: 'Consistency',
    criteriaDescription: 'Reach a 30-day learning streak.',
    targetCount: 30,
    xpReward: 250,
    hidden: false,
  },

  // Programming
  {
    id: 'ach-python-beginner',
    name: 'Python Beginner',
    description: 'Complete at least 4 lessons in Python Fundamentals.',
    icon: 'Code2',
    category: 'Programming',
    criteriaDescription: 'Complete 4 Python Fundamentals lessons.',
    targetCount: 4,
    xpReward: 30,
    hidden: false,
  },
  {
    id: 'ach-js-explorer',
    name: 'JavaScript Explorer',
    description: 'Complete at least 2 lessons in JavaScript Fundamentals.',
    icon: 'Code2',
    category: 'Programming',
    criteriaDescription: 'Complete 2 JavaScript Fundamentals lessons.',
    targetCount: 2,
    xpReward: 25,
    hidden: false,
  },
  {
    id: 'ach-sql-explorer',
    name: 'SQL Explorer',
    description: 'Complete at least 2 lessons in SQL for Data Analysis.',
    icon: 'Database',
    category: 'Programming',
    criteriaDescription: 'Complete 2 SQL for Data Analysis lessons.',
    targetCount: 2,
    xpReward: 25,
    hidden: false,
  },
  {
    id: 'ach-multi-language',
    name: 'Multi-Language Learner',
    description: 'Solve coding challenges in at least 2 different languages.',
    icon: 'Globe',
    category: 'Programming',
    criteriaDescription: 'Solve challenges in 2+ programming languages.',
    targetCount: 2,
    xpReward: 40,
    hidden: false,
  },

  // Problem Solving
  {
    id: 'ach-solver-10',
    name: 'Problem Solver',
    description: 'Solve 10 coding challenges.',
    icon: 'Swords',
    category: 'Problem Solving',
    criteriaDescription: 'Solve 10 unique coding challenges.',
    targetCount: 10,
    xpReward: 50,
    hidden: false,
  },
  {
    id: 'ach-solver-25',
    name: 'Persistent Coder',
    description: 'Solve 25 coding challenges.',
    icon: 'Swords',
    category: 'Problem Solving',
    criteriaDescription: 'Solve 25 unique coding challenges.',
    targetCount: 25,
    xpReward: 100,
    hidden: false,
  },
  {
    id: 'ach-solver-50',
    name: 'Challenge Master',
    description: 'Solve 50 coding challenges.',
    icon: 'Trophy',
    category: 'Problem Solving',
    criteriaDescription: 'Solve 50 unique coding challenges.',
    targetCount: 50,
    xpReward: 200,
    hidden: false,
  },
  {
    id: 'ach-assessment-3',
    name: 'Assessment Achiever',
    description: 'Pass 3 distinct skill assessments.',
    icon: 'Award',
    category: 'Problem Solving',
    criteriaDescription: 'Pass 3 assessments.',
    targetCount: 3,
    xpReward: 75,
    hidden: false,
  },

  // Project Development
  {
    id: 'ach-builder-1',
    name: 'Builder',
    description: 'Complete your first guided programming project.',
    icon: 'Hammer',
    category: 'Project Development',
    criteriaDescription: 'Complete 1 guided project.',
    targetCount: 1,
    xpReward: 50,
    hidden: false,
  },
  {
    id: 'ach-builder-5',
    name: 'Project Developer',
    description: 'Complete 5 guided programming projects.',
    icon: 'Layers',
    category: 'Project Development',
    criteriaDescription: 'Complete 5 guided projects.',
    targetCount: 5,
    xpReward: 150,
    hidden: false,
  },
  {
    id: 'ach-advanced-builder',
    name: 'Advanced Builder',
    description: 'Complete an Advanced-level guided project.',
    icon: 'Rocket',
    category: 'Project Development',
    criteriaDescription: 'Complete 1 Advanced guided project.',
    targetCount: 1,
    xpReward: 100,
    hidden: false,
  },
  {
    id: 'ach-milestone-5',
    name: 'Milestone Driven',
    description: 'Complete 5 project milestones across guided projects.',
    icon: 'Flag',
    category: 'Project Development',
    criteriaDescription: 'Complete 5 project milestones.',
    targetCount: 5,
    xpReward: 40,
    hidden: false,
  },

  // Learning
  {
    id: 'ach-course-graduate',
    name: 'Course Graduate',
    description: 'Complete all lessons in an eligible PRO course.',
    icon: 'GraduationCap',
    category: 'Learning',
    criteriaDescription: 'Complete 1 full course.',
    targetCount: 1,
    xpReward: 100,
    hidden: false,
  },
  {
    id: 'ach-path-finisher',
    name: 'Path Finisher',
    description: 'Complete every course in a learning path.',
    icon: 'Compass',
    category: 'Learning',
    criteriaDescription: 'Complete 1 full learning path.',
    targetCount: 1,
    xpReward: 200,
    hidden: false,
  },
];

interface OwnerMetrics {
  totalLessonsCompleted: number;
  pythonLessonsCompleted: number;
  jsLessonsCompleted: number;
  sqlLessonsCompleted: number;
  completedCoursesCount: number;
  completedPathsCount: number;
  totalSubmissions: number;
  solvedChallenges: number;
  solvedLanguagesCount: number;
  passedAssessmentsCount: number;
  longestStreak: number;
  startedProjectsCount: number;
  completedProjectsCount: number;
  completedAdvancedProjectsCount: number;
  completedMilestonesCount: number;
}

const ADVANCED_PROJECT_IDS = new Set([
  'proj-11',
  'proj-12',
  'proj-13',
  'proj-14',
  'proj-15',
]);

function collectOwnerMetrics(ownerToken: string): OwnerMetrics {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);

  const courseProgress = getAllCourseProgressForOwner(ownerToken);
  let totalLessonsCompleted = 0;
  let pythonLessonsCompleted = 0;
  let jsLessonsCompleted = 0;
  let sqlLessonsCompleted = 0;
  let completedCoursesCount = 0;
  const completedCourseIds = new Set<string>();

  for (const cp of courseProgress) {
    const count = cp.completedLessonIds.length;
    totalLessonsCompleted += count;
    if (cp.courseId === 'course-python-fundamentals') {
      pythonLessonsCompleted = count;
    } else if (cp.courseId === 'course-javascript-fundamentals') {
      jsLessonsCompleted = count;
    } else if (cp.courseId === 'course-sql-for-data-analysis') {
      sqlLessonsCompleted = count;
    }
    if (cp.completedAt) {
      completedCoursesCount += 1;
      completedCourseIds.add(cp.courseId);
    }
  }

  let completedPathsCount = 0;
  const paths = getLearningPaths();
  for (const p of paths) {
    const fullReady = p.completeCourseCount;
    if (fullReady > 0 && p.courseCount === fullReady) {
      // Only paths where every course exists & is completed
      const allDone = completedCourseIds.size >= p.courseCount;
      if (allDone) completedPathsCount += 1;
    }
  }
  // Check explicit path course IDs via getCourseById if needed
  void getCourseById;

  const practiceProgress = getPracticeProgressForOwner(ownerToken);
  const submissions = listSubmissionsForOwner(ownerToken, { limit: 100 });
  const solvedLangs = new Set(
    submissions.filter((s) => s.verdict === 'ACCEPTED').map((s) => s.language)
  );

  const attempts = listAssessmentAttemptsForOwner(ownerToken);
  const passedSlugs = new Set(
    attempts.filter((a) => a.passed === true).map((a) => a.assessmentSlug)
  );

  const streak = getStreakForOwner(ownerToken);

  const startedRow = db
    .prepare(
      'SELECT COUNT(*) AS cnt FROM project_user_progress WHERE owner_token_hash = ?'
    )
    .get(ownerHash) as { cnt: number } | undefined;

  const completedRows = db
    .prepare(
      "SELECT project_id FROM project_user_progress WHERE owner_token_hash = ? AND completed_at IS NOT NULL"
    )
    .all(ownerHash) as Array<{ project_id: string }>;

  const milestoneRow = db
    .prepare(
      'SELECT COUNT(*) AS cnt FROM project_milestone_completions WHERE owner_token_hash = ?'
    )
    .get(ownerHash) as { cnt: number } | undefined;

  return {
    totalLessonsCompleted,
    pythonLessonsCompleted,
    jsLessonsCompleted,
    sqlLessonsCompleted,
    completedCoursesCount,
    completedPathsCount,
    totalSubmissions: practiceProgress.totalSubmissions,
    solvedChallenges: practiceProgress.solvedCount,
    solvedLanguagesCount: solvedLangs.size,
    passedAssessmentsCount: passedSlugs.size,
    longestStreak: streak.longestStreak,
    startedProjectsCount: startedRow?.cnt ?? 0,
    completedProjectsCount: completedRows.length,
    completedAdvancedProjectsCount: completedRows.filter((r) =>
      ADVANCED_PROJECT_IDS.has(r.project_id)
    ).length,
    completedMilestonesCount: milestoneRow?.cnt ?? 0,
  };
}

function getProgressForAchievement(
  id: string,
  m: OwnerMetrics
): number {
  switch (id) {
    case 'ach-first-steps':
      return m.totalLessonsCompleted;
    case 'ach-hello-world':
      return m.totalSubmissions;
    case 'ach-first-challenge':
    case 'ach-solver-10':
    case 'ach-solver-25':
    case 'ach-solver-50':
      return m.solvedChallenges;
    case 'ach-project-starter':
      return m.startedProjectsCount;
    case 'ach-streak-3':
    case 'ach-streak-7':
    case 'ach-streak-14':
    case 'ach-streak-30':
      return m.longestStreak;
    case 'ach-python-beginner':
      return m.pythonLessonsCompleted;
    case 'ach-js-explorer':
      return m.jsLessonsCompleted;
    case 'ach-sql-explorer':
      return m.sqlLessonsCompleted;
    case 'ach-multi-language':
      return m.solvedLanguagesCount;
    case 'ach-assessment-3':
      return m.passedAssessmentsCount;
    case 'ach-builder-1':
    case 'ach-builder-5':
      return m.completedProjectsCount;
    case 'ach-advanced-builder':
      return m.completedAdvancedProjectsCount;
    case 'ach-milestone-5':
      return m.completedMilestonesCount;
    case 'ach-course-graduate':
      return m.completedCoursesCount;
    case 'ach-path-finisher':
      return m.completedPathsCount;
    default:
      return 0;
  }
}

export function evaluateAndUnlockAchievements(
  ownerToken: string,
  now?: Date
): Array<{ id: string; name: string; xpReward: number }> {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const metrics = collectOwnerMetrics(ownerToken);
  const nowIso = (now ?? new Date()).toISOString();
  const newlyUnlocked: Array<{ id: string; name: string; xpReward: number }> = [];

  for (const def of ACHIEVEMENT_CATALOG) {
    const progress = getProgressForAchievement(def.id, metrics);
    if (progress < def.targetCount) continue;

    const info = db
      .prepare(
        `INSERT OR IGNORE INTO user_achievements (id, owner_token_hash, achievement_id, unlocked_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(crypto.randomUUID(), ownerHash, def.id, nowIso);

    if (Number(info.changes) > 0) {
      newlyUnlocked.push({
        id: def.id,
        name: def.name,
        xpReward: def.xpReward,
      });
      awardXpTransaction({
        ownerToken,
        activityType: 'ACHIEVEMENT_UNLOCK',
        activityId: def.id,
        xpAmount: def.xpReward,
        idempotencyKey: `achievement:${def.id}`,
        description: `Unlocked achievement: ${def.name}`,
        now,
      });
    }
  }

  return newlyUnlocked;
}

export function getAchievementsWithStatusForOwner(
  ownerToken: string
): AchievementWithStatus[] {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const metrics = collectOwnerMetrics(ownerToken);

  const unlockedRows = db
    .prepare(
      'SELECT achievement_id, unlocked_at FROM user_achievements WHERE owner_token_hash = ?'
    )
    .all(ownerHash) as Array<{ achievement_id: string; unlocked_at: string }>;

  const unlockedMap = new Map(
    unlockedRows.map((r) => [r.achievement_id, r.unlocked_at])
  );

  return ACHIEVEMENT_CATALOG.map((def) => {
    const unlockedAt = unlockedMap.get(def.id) ?? null;
    const rawProgress = getProgressForAchievement(def.id, metrics);
    return {
      ...def,
      unlocked: Boolean(unlockedAt),
      unlockedAt,
      currentProgress: Math.min(def.targetCount, rawProgress),
    };
  });
}
