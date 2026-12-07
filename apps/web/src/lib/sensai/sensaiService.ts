import crypto from 'node:crypto';
import { getPublicAiStatus, generateWithFallback } from '@codeorbit/ai';
import {
  ConfidenceLevel,
  SensaiAssessmentQuestionPublic,
  SensaiAssessmentResult,
  SensaiInsightReport,
  SensaiLearnerSummary,
  SensaiRecommendation,
  SensaiRoadmap,
  SensaiRoadmapItem,
  SkillScoreRecord,
  SkillStatus,
} from '@codeorbit/shared';
import { checkAiFeatureAccess, recordAiUsageEvent } from '@/lib/ai/guard';
import { buildSensaiInsightPrompt } from '@/lib/ai/prompts/sensai';
import { calculateLevelInfo } from '@/lib/gamification/xpAndLevels';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getPhase12Db } from '@/lib/phase12/db';
import { getPhase13Db } from '@/lib/phase13/db';
import { isProDemoModeActive } from '@/lib/pro/entitlements';
import {
  SENSAI_ASSESSMENT_BANK,
  SKILL_TAXONOMY,
  toPublicQuestion,
} from '@/lib/sensai/taxonomy';

const DISCLAIMER =
  'SensAI skill estimates and roadmaps are personalized learning guidance based on your recorded CodeOrbit activity, not an accredited examination or professional certification.';

export function getSensaiLearnerSummary(ownerToken: string): SensaiLearnerSummary {
  const p12 = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const xpRow = p12
    .prepare(`SELECT COALESCE(SUM(xp_amount), 0) AS total_xp FROM user_xp_transactions WHERE owner_token_hash = ?`)
    .get(ownerHash) as { total_xp: number };
  const streakRow = p12
    .prepare(`SELECT current_streak FROM user_streaks WHERE owner_token_hash = ?`)
    .get(ownerHash) as { current_streak: number } | undefined;
  const projStarted = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM project_user_progress WHERE owner_token_hash = ?`)
    .get(ownerHash) as { cnt: number };
  const projCompleted = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM project_user_progress WHERE owner_token_hash = ? AND review_status = 'COMPLETED'`)
    .get(ownerHash) as { cnt: number };
  const lessonsRow = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM user_xp_transactions WHERE owner_token_hash = ? AND activity_type = 'LESSON_COMPLETED'`)
    .get(ownerHash) as { cnt: number };
  const attemptsRow = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM user_xp_transactions WHERE owner_token_hash = ? AND activity_type IN ('CHALLENGE_ATTEMPTED', 'CHALLENGE_SOLVED')`)
    .get(ownerHash) as { cnt: number };
  const solvedRow = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM user_xp_transactions WHERE owner_token_hash = ? AND activity_type = 'CHALLENGE_SOLVED'`)
    .get(ownerHash) as { cnt: number };
  const assessRow = p12
    .prepare(`SELECT COUNT(*) AS cnt FROM user_xp_transactions WHERE owner_token_hash = ? AND activity_type = 'ASSESSMENT_PASSED'`)
    .get(ownerHash) as { cnt: number };

  const totalXp = xpRow?.total_xp ?? 0;
  const level = calculateLevelInfo(totalXp);

  return {
    tutorialsCompleted: 0,
    proLessonsCompleted: lessonsRow?.cnt ?? 0,
    challengesAttempted: attemptsRow?.cnt ?? 0,
    challengesSolved: solvedRow?.cnt ?? 0,
    assessmentsPassed: assessRow?.cnt ?? 0,
    projectsStarted: projStarted?.cnt ?? 0,
    projectsCompleted: projCompleted?.cnt ?? 0,
    totalXp,
    currentLevel: level.level,
    currentStreak: streakRow?.current_streak ?? 0,
  };
}

function statusFromScore(score: number, evidenceCount: number): SkillStatus {
  if (evidenceCount === 0) return 'NOT_STARTED';
  if (score < 35) return 'BEGINNER';
  if (score < 60) return 'DEVELOPING';
  if (score < 85) return 'PROFICIENT';
  return 'STRONG';
}

function confidenceFromEvidence(evidenceCount: number): ConfidenceLevel {
  if (evidenceCount >= 5) return 'HIGH';
  if (evidenceCount >= 2) return 'MEDIUM';
  return 'LOW';
}

export function computeDeterministicSkills(ownerToken: string): SkillScoreRecord[] {
  const summary = getSensaiLearnerSummary(ownerToken);

  const db = getPhase13Db();
  const latestAssess = db
    .prepare(
      `SELECT result_json FROM sensai_assessments WHERE owner_token = ? AND status = 'SUBMITTED' ORDER BY submitted_at DESC LIMIT 1`
    )
    .get(ownerToken) as { result_json: string } | undefined;

  const assessBySkill = new Map<string, { percentage: number; total: number }>();
  if (latestAssess?.result_json) {
    try {
      const parsed = JSON.parse(latestAssess.result_json) as SensaiAssessmentResult;
      for (const t of parsed.topicBreakdown) {
        assessBySkill.set(t.skillId, { percentage: t.percentage, total: t.total });
      }
    } catch {
      // ignore malformed
    }
  }

  return SKILL_TAXONOMY.map((skill) => {
    let evidenceCount = 0;
    let score = 0;

    if (skill.category === 'Programming Fundamentals' && summary.proLessonsCompleted > 0) {
      evidenceCount += summary.proLessonsCompleted;
      score += Math.min(45, summary.proLessonsCompleted * 10);
    }
    if (
      (skill.category === 'Data Structures' || skill.category === 'Algorithms') &&
      summary.challengesSolved > 0
    ) {
      evidenceCount += summary.challengesSolved;
      score += Math.min(60, summary.challengesSolved * 20);
    }
    if (skill.category === 'Web Development' && summary.projectsCompleted > 0) {
      evidenceCount += summary.projectsCompleted;
      score += Math.min(60, summary.projectsCompleted * 30);
    }

    const assess = assessBySkill.get(skill.id);
    if (assess) {
      evidenceCount += assess.total;
      score = Math.min(100, Math.round(score * 0.5 + assess.percentage * 0.6));
    }

    score = Math.max(0, Math.min(100, score));
    const status = statusFromScore(score, evidenceCount);
    const confidence = confidenceFromEvidence(evidenceCount);

    return {
      skillId: skill.id,
      name: skill.name,
      category: skill.category,
      score,
      status,
      confidence,
      evidenceCount,
      explanation:
        evidenceCount === 0
          ? 'No recorded CodeOrbit activity for this skill yet.'
          : `Based on ${evidenceCount} verified learning/practice evidence item(s).`,
    };
  });
}

export function getSensaiRecommendations(ownerToken: string): SensaiRecommendation[] {
  const skills = computeDeterministicSkills(ownerToken);
  const proActive = isProDemoModeActive();

  const weakOrUnstarted = skills
    .filter((s) => s.status === 'NOT_STARTED' || s.score < 60)
    .slice(0, 5);

  const recs: SensaiRecommendation[] = weakOrUnstarted.map((skill, idx) => {
    const def = SKILL_TAXONOMY.find((d) => d.id === skill.skillId)!;
    return {
      id: `rec-${skill.skillId}`,
      title: `Practice ${skill.name}`,
      reason:
        skill.evidenceCount === 0
          ? `You haven't started ${skill.name} yet. Begin with guided tutorials and foundational exercises.`
          : `Your ${skill.name} score is ${skill.score}/100 (${skill.status}). Reinforce it with targeted practice.`,
      itemType: idx % 2 === 0 ? 'tutorial' : 'challenge',
      skillId: skill.skillId,
      skillName: skill.name,
      difficulty: skill.score < 35 ? 'Beginner' : 'Intermediate',
      estimatedMinutes: 25,
      href: idx % 2 === 0 ? def.tutorialHref : def.practiceHref,
      priority: idx < 2 ? 'HIGH' : 'MEDIUM',
      requiresPro: false,
    };
  });

  if (proActive) {
    recs.push({
      id: 'rec-pro-python',
      title: 'Python Fundamentals (PRO Course)',
      reason: 'Continue your structured PRO course lessons to build strong fundamentals.',
      itemType: 'course',
      skillId: 'variables-types',
      skillName: 'Variables & Data Types',
      difficulty: 'Beginner',
      estimatedMinutes: 45,
      href: '/pro/courses/python-fundamentals',
      priority: 'MEDIUM',
      requiresPro: true,
    });
  }

  return recs;
}

export function startSensaiAssessment(
  ownerToken: string,
  input: { language: string; experienceLevel: string; goal: string; weeklyHours: number }
): { assessmentId: string; questions: SensaiAssessmentQuestionPublic[] } {
  const db = getPhase13Db();
  const id = `sa_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();
  const questions = SENSAI_ASSESSMENT_BANK.map(toPublicQuestion);

  db.prepare(
    `INSERT INTO sensai_assessments
     (id, owner_token, language, experience_level, goal, weekly_hours, question_ids_json, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'IN_PROGRESS', ?)`
  ).run(
    id,
    ownerToken,
    input.language,
    input.experienceLevel,
    input.goal,
    input.weeklyHours,
    JSON.stringify(questions.map((q) => q.id)),
    now
  );

  return { assessmentId: id, questions };
}

export function submitSensaiAssessment(
  ownerToken: string,
  assessmentId: string,
  answers: Record<string, number>
): SensaiAssessmentResult {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM sensai_assessments WHERE id = ?`)
    .get(assessmentId) as
    | {
        id: string;
        owner_token: string;
        language: string;
        experience_level: string;
        goal: string;
        status: string;
        result_json: string | null;
      }
    | undefined;

  if (!row || row.owner_token !== ownerToken) {
    throw new Error('Assessment not found.');
  }
  if (row.status === 'SUBMITTED' && row.result_json) {
    return JSON.parse(row.result_json) as SensaiAssessmentResult;
  }

  let correctTotal = 0;
  const topicMap = new Map<string, { correct: number; total: number }>();

  for (const q of SENSAI_ASSESSMENT_BANK) {
    const entry = topicMap.get(q.skillId) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (answers[q.id] === q.correctIndex) {
      entry.correct += 1;
      correctTotal += 1;
    }
    topicMap.set(q.skillId, entry);
  }

  const overallScore = Math.round((correctTotal / SENSAI_ASSESSMENT_BANK.length) * 100);
  const topicBreakdown = Array.from(topicMap.entries()).map(([skillId, stats]) => {
    const def = SKILL_TAXONOMY.find((s) => s.id === skillId);
    const pct = Math.round((stats.correct / stats.total) * 100);
    return {
      skillId,
      skillName: def?.name ?? skillId,
      correct: stats.correct,
      total: stats.total,
      percentage: pct,
    };
  });

  const strengths = topicBreakdown.filter((t) => t.percentage >= 70).map((t) => t.skillName);
  const weaknesses = topicBreakdown.filter((t) => t.percentage < 70).map((t) => t.skillName);

  const now = new Date().toISOString();
  const result: SensaiAssessmentResult = {
    id: assessmentId,
    language: row.language,
    experienceLevel: row.experience_level,
    goal: row.goal,
    overallScore,
    estimatedLevel: statusFromScore(overallScore, SENSAI_ASSESSMENT_BANK.length),
    strengths,
    weaknesses,
    topicBreakdown,
    disclaimer: DISCLAIMER,
    createdAt: now,
  };

  db.prepare(
    `UPDATE sensai_assessments
     SET overall_score = ?, estimated_level = ?, result_json = ?, status = 'SUBMITTED', submitted_at = ?
     WHERE id = ?`
  ).run(overallScore, result.estimatedLevel, JSON.stringify(result), now, assessmentId);

  return result;
}

export function getSensaiAssessmentHistory(ownerToken: string): SensaiAssessmentResult[] {
  const db = getPhase13Db();
  const rows = db
    .prepare(
      `SELECT result_json FROM sensai_assessments
       WHERE owner_token = ? AND status = 'SUBMITTED'
       ORDER BY submitted_at DESC LIMIT 20`
    )
    .all(ownerToken) as Array<{ result_json: string }>;

  return rows
    .map((r) => {
      try {
        return JSON.parse(r.result_json) as SensaiAssessmentResult;
      } catch {
        return null;
      }
    })
    .filter((r): r is SensaiAssessmentResult => r !== null);
}

function buildRoadmapItemsForGoal(goal: string): SensaiRoadmapItem[] {
  const lower = goal.toLowerCase();
  if (lower.includes('sql') || lower.includes('data')) {
    return [
      { id: 'rm-1', stage: 1, title: 'SQLite Online IDE Basics', itemType: 'tutorial', href: '/sql', estimatedMinutes: 45, completed: false, requiresPro: false },
      { id: 'rm-2', stage: 2, title: 'SQL for Data Analysis (PRO)', itemType: 'course', href: '/pro/courses/sql-for-data-analysis', estimatedMinutes: 180, completed: false, requiresPro: true },
      { id: 'rm-3', stage: 3, title: 'Data Analysis Dashboard Project', itemType: 'project', href: '/projects/data-analysis-dashboard', estimatedMinutes: 420, completed: false, requiresPro: true },
    ];
  }
  if (lower.includes('web') || lower.includes('javascript') || lower.includes('full stack')) {
    return [
      { id: 'rm-1', stage: 1, title: 'JavaScript Tutorials', itemType: 'tutorial', href: '/learn/javascript', estimatedMinutes: 60, completed: false, requiresPro: false },
      { id: 'rm-2', stage: 2, title: 'Personal Portfolio Website', itemType: 'project', href: '/projects/personal-portfolio-website', estimatedMinutes: 180, completed: false, requiresPro: false },
      { id: 'rm-3', stage: 3, title: 'Full Stack Task Management App', itemType: 'project', href: '/projects/full-stack-task-management-application', estimatedMinutes: 480, completed: false, requiresPro: false },
    ];
  }
  return [
    { id: 'rm-1', stage: 1, title: 'Python Programming Tutorials', itemType: 'tutorial', href: '/learn/python', estimatedMinutes: 60, completed: false, requiresPro: false },
    { id: 'rm-2', stage: 2, title: 'Practice Coding Challenges', itemType: 'challenge', href: '/practice', estimatedMinutes: 90, completed: false, requiresPro: false },
    { id: 'rm-3', stage: 3, title: 'Student Grade Calculator Project', itemType: 'project', href: '/projects/student-grade-calculator', estimatedMinutes: 150, completed: false, requiresPro: false },
  ];
}

export function createRoadmap(ownerToken: string, goal: string): SensaiRoadmap {
  const db = getPhase13Db();
  const prevRow = db
    .prepare(`SELECT MAX(version) AS max_v FROM sensai_roadmaps WHERE owner_token = ? AND goal = ?`)
    .get(ownerToken, goal) as { max_v: number | null };

  const version = (prevRow?.max_v ?? 0) + 1;
  const items = buildRoadmapItemsForGoal(goal);
  const totalEstimatedHours =
    Math.round((items.reduce((s, i) => s + i.estimatedMinutes, 0) / 60) * 10) / 10;
  const id = `rmap_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO sensai_roadmaps
     (id, owner_token, goal, version, total_estimated_hours, items_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, ownerToken, goal, version, totalEstimatedHours, JSON.stringify(items), now, now);

  return {
    id,
    goal,
    version,
    totalEstimatedHours,
    completedCount: 0,
    totalCount: items.length,
    items,
    createdAt: now,
    updatedAt: now,
  };
}

export function listRoadmaps(ownerToken: string): SensaiRoadmap[] {
  const db = getPhase13Db();
  const rows = db
    .prepare(`SELECT * FROM sensai_roadmaps WHERE owner_token = ? ORDER BY updated_at DESC`)
    .all(ownerToken) as Array<{
    id: string;
    goal: string;
    version: number;
    total_estimated_hours: number;
    items_json: string;
    created_at: string;
    updated_at: string;
  }>;

  return rows.map((r) => {
    const items = JSON.parse(r.items_json) as SensaiRoadmapItem[];
    return {
      id: r.id,
      goal: r.goal,
      version: r.version,
      totalEstimatedHours: r.total_estimated_hours,
      completedCount: items.filter((i) => i.completed).length,
      totalCount: items.length,
      items,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  });
}

export function updateRoadmapItem(
  ownerToken: string,
  roadmapId: string,
  itemId: string,
  completed: boolean
): SensaiRoadmap | null {
  const db = getPhase13Db();
  const row = db
    .prepare(`SELECT * FROM sensai_roadmaps WHERE id = ? AND owner_token = ?`)
    .get(roadmapId, ownerToken) as
    | {
        id: string;
        goal: string;
        version: number;
        total_estimated_hours: number;
        items_json: string;
        created_at: string;
      }
    | undefined;

  if (!row) return null;

  const items = (JSON.parse(row.items_json) as SensaiRoadmapItem[]).map((item) =>
    item.id === itemId ? { ...item, completed } : item
  );
  const now = new Date().toISOString();

  db.prepare(`UPDATE sensai_roadmaps SET items_json = ?, updated_at = ? WHERE id = ?`).run(
    JSON.stringify(items),
    now,
    roadmapId
  );

  return {
    id: row.id,
    goal: row.goal,
    version: row.version,
    totalEstimatedHours: row.total_estimated_hours,
    completedCount: items.filter((i) => i.completed).length,
    totalCount: items.length,
    items,
    createdAt: row.created_at,
    updatedAt: now,
  };
}

export async function getSensaiInsights(ownerToken: string): Promise<SensaiInsightReport> {
  const summary = getSensaiLearnerSummary(ownerToken);
  const skills = computeDeterministicSkills(ownerToken);
  const strengths = skills.filter((s) => s.score >= 60).map((s) => s.name);
  const focusAreas = skills
    .filter((s) => s.status === 'NOT_STARTED' || s.score < 60)
    .slice(0, 4)
    .map((s) => s.name);

  const deterministicSummary = `You have earned ${summary.totalXp} XP (Level ${summary.currentLevel}), solved ${summary.challengesSolved} coding challenge(s), completed ${summary.proLessonsCompleted} PRO lesson(s), and completed ${summary.projectsCompleted} guided project(s).`;

  const aiStatus = getPublicAiStatus();
  if (!aiStatus.configured) {
    return {
      deterministicSummary,
      strengths,
      focusAreas,
      aiExplanation: null,
      aiAvailable: false,
      disclaimer: DISCLAIMER,
    };
  }

  try {
    checkAiFeatureAccess(ownerToken, 'sensai_insights');
    const prompt = buildSensaiInsightPrompt(summary, skills);
    const res = await generateWithFallback({
      systemInstruction: 'You are SensAI, CodeOrbit personalized learning advisor.',
      messages: [{ role: 'user', content: prompt }],
      maxOutputTokens: 400,
    });
    recordAiUsageEvent({
      ownerToken,
      feature: 'sensai_insights',
      provider: res.provider,
      model: res.model,
      inputTokens: res.usage?.inputTokens,
      outputTokens: res.usage?.outputTokens,
      status: 'SUCCESS',
    });
    return {
      deterministicSummary,
      strengths,
      focusAreas,
      aiExplanation: res.text,
      aiAvailable: true,
      disclaimer: DISCLAIMER,
    };
  } catch {
    return {
      deterministicSummary,
      strengths,
      focusAreas,
      aiExplanation: null,
      aiAvailable: false,
      disclaimer: DISCLAIMER,
    };
  }
}
