import crypto from 'node:crypto';
import {
  GuidedProject,
  GuidedProjectCatalogItem,
  NewlyAwardedReward,
  ProjectCheckResult,
  ProjectDifficulty,
  ProjectReviewStatus,
  ProjectSubmissionRecord,
  ProjectUserProgress,
  SavedProject,
} from '@codeorbit/shared';
import { createProject, getProjectById } from '@/lib/playground/projectStore';
import { hashPracticeOwner } from '@/lib/practice/practiceStore';
import { getPhase12Db } from '@/lib/phase12/db';
import { evaluateAndUnlockAchievements } from '@/lib/gamification/achievements';
import { rewardLearningActivity } from '@/lib/gamification/service';
import { XP_REWARDS } from '@/lib/gamification/xpAndLevels';
import {
  GUIDED_PROJECTS,
  evaluateProjectAccess,
  getProjectById as getGuidedProjectById,
  getProjectBySlug,
  toProjectCatalogItem,
} from './catalog';

interface ProgressRow {
  id: string;
  owner_token_hash: string;
  project_id: string;
  workspace_project_id: string | null;
  current_milestone_id: string | null;
  review_status: string;
  started_at: string;
  updated_at: string;
  completed_at: string | null;
}

function getStartCountsMap(): Map<string, number> {
  const db = getPhase12Db();
  const rows = db
    .prepare(
      'SELECT project_id, COUNT(*) AS cnt FROM project_user_progress GROUP BY project_id'
    )
    .all() as Array<{ project_id: string; cnt: number }>;
  return new Map(rows.map((r) => [r.project_id, r.cnt]));
}

export function queryGuidedProjects(query: {
  q?: string;
  language?: string;
  difficulty?: string;
  category?: string;
  duration?: string;
  sort?: string;
} = {}): GuidedProjectCatalogItem[] {
  const startCounts = getStartCountsMap();
  const q = query.q?.trim().toLowerCase() ?? '';
  const lang = query.language?.trim().toLowerCase() ?? '';
  const diff = query.difficulty?.trim().toLowerCase() ?? '';
  const cat = query.category?.trim().toLowerCase() ?? '';
  const dur = query.duration ?? 'all';
  const sort = query.sort ?? 'recommended';

  const filtered = GUIDED_PROJECTS.filter((p) => {
    if (q) {
      const hay = [p.title, p.description, p.language, p.category, ...p.technologies]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (lang && lang !== 'all' && p.language.toLowerCase() !== lang) return false;
    if (diff && diff !== 'all' && p.difficulty.toLowerCase() !== diff) return false;
    if (cat && cat !== 'all' && p.category.toLowerCase() !== cat) return false;
    if (dur === 'short' && p.estimatedHours > 3) return false;
    if (dur === 'medium' && (p.estimatedHours <= 3 || p.estimatedHours > 6)) return false;
    if (dur === 'long' && p.estimatedHours <= 6) return false;
    return true;
  });

  const diffRank: Record<ProjectDifficulty, number> = {
    Beginner: 1,
    Intermediate: 2,
    Advanced: 3,
  };

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'difficulty') {
      return diffRank[a.difficulty] - diffRank[b.difficulty] || a.title.localeCompare(b.title);
    }
    if (sort === 'duration') {
      return a.estimatedHours - b.estimatedHours;
    }
    if (sort === 'popularity') {
      const cA = startCounts.get(a.id) ?? 0;
      const cB = startCounts.get(b.id) ?? 0;
      if (cB !== cA) return cB - cA;
      return a.title.localeCompare(b.title);
    }
    // recommended: free & beginner-friendly first
    const sA = (a.accessLevel === 'FREE' ? 2 : 0) + (a.difficulty === 'Beginner' ? 1 : 0);
    const sB = (b.accessLevel === 'FREE' ? 2 : 0) + (b.difficulty === 'Beginner' ? 1 : 0);
    if (sB !== sA) return sB - sA;
    return a.title.localeCompare(b.title);
  });

  return sorted.map((p) => toProjectCatalogItem(p, startCounts.get(p.id) ?? 0));
}

export function getProjectProgressForOwner(
  ownerToken: string,
  projectId: string
): ProjectUserProgress | null {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const project = getGuidedProjectById(projectId);
  if (!project) return null;

  const row = db
    .prepare(
      'SELECT * FROM project_user_progress WHERE owner_token_hash = ? AND project_id = ?'
    )
    .get(ownerHash, projectId) as ProgressRow | undefined;

  if (!row) return null;

  const completedRows = db
    .prepare(
      'SELECT milestone_id FROM project_milestone_completions WHERE owner_token_hash = ? AND project_id = ?'
    )
    .all(ownerHash, projectId) as Array<{ milestone_id: string }>;

  const completedMilestoneIds = completedRows.map((r) => r.milestone_id);
  const total = project.milestones.length;
  const pct =
    total > 0
      ? Math.min(100, Math.round((completedMilestoneIds.length / total) * 100))
      : 0;

  return {
    projectId: row.project_id,
    workspaceProjectId: row.workspace_project_id,
    completedMilestoneIds,
    currentMilestoneId: row.current_milestone_id,
    reviewStatus: row.review_status as ProjectReviewStatus,
    progressPercentage: pct,
    startedAt: row.started_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at,
  };
}

export function getAllProjectProgressForOwner(
  ownerToken: string
): ProjectUserProgress[] {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const rows = db
    .prepare(
      'SELECT project_id FROM project_user_progress WHERE owner_token_hash = ? ORDER BY updated_at DESC'
    )
    .all(ownerHash) as Array<{ project_id: string }>;

  return rows
    .map((r) => getProjectProgressForOwner(ownerToken, r.project_id))
    .filter((p): p is ProjectUserProgress => p !== null);
}

export function startGuidedProject(
  ownerToken: string,
  slug: string
):
  | {
      ok: true;
      project: GuidedProject;
      progress: ProjectUserProgress;
      workspace: SavedProject;
      newlyUnlocked: Array<{ id: string; name: string; xpReward: number }>;
    }
  | { ok: false; error: string; status: number } {
  const project = getProjectBySlug(slug);
  if (!project) {
    return { ok: false, error: 'Project not found', status: 404 };
  }

  const access = evaluateProjectAccess(project);
  if (!access.allowed) {
    return { ok: false, error: access.reason, status: 403 };
  }

  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);
  const existing = getProjectProgressForOwner(ownerToken, project.id);

  if (existing?.workspaceProjectId) {
    const res = getProjectById(
      existing.workspaceProjectId,
      ownerToken
    );
    if (res.status === 'OK') {
      return {
        ok: true,
        project,
        progress: existing,
        workspace: res.project,
        newlyUnlocked: [],
      };
    }
  }

  const workspace = createProject(
    {
      title: project.title,
      visibility: 'PRIVATE',
      files: project.starterFiles,
      folders: project.starterFolders,
    },
    ownerToken
  );

  const now = new Date().toISOString();
  const firstMilestoneId = project.milestones[0]?.id ?? null;

  if (!existing) {
    db.prepare(
      `INSERT INTO project_user_progress (
        id, owner_token_hash, project_id, workspace_project_id, current_milestone_id,
        review_status, started_at, updated_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, 'NOT_SUBMITTED', ?, ?, NULL)`
    ).run(
      crypto.randomUUID(),
      ownerHash,
      project.id,
      workspace.id,
      firstMilestoneId,
      now,
      now
    );
  } else {
    db.prepare(
      `UPDATE project_user_progress
       SET workspace_project_id = ?, updated_at = ?
       WHERE owner_token_hash = ? AND project_id = ?`
    ).run(workspace.id, now, ownerHash, project.id);
  }

  const newlyUnlocked = evaluateAndUnlockAchievements(ownerToken);
  const progress = getProjectProgressForOwner(ownerToken, project.id)!;

  return {
    ok: true,
    project,
    progress,
    workspace,
    newlyUnlocked,
  };
}

export function completeProjectMilestone(params: {
  ownerToken: string;
  slug: string;
  milestoneId: string;
}):
  | {
      ok: true;
      progress: ProjectUserProgress;
      reward: NewlyAwardedReward;
    }
  | { ok: false; error: string; status: number } {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    return { ok: false, error: 'Project not found', status: 404 };
  }

  const access = evaluateProjectAccess(project);
  if (!access.allowed) {
    return { ok: false, error: access.reason, status: 403 };
  }

  const milestone = project.milestones.find((m) => m.id === params.milestoneId);
  if (!milestone) {
    return { ok: false, error: 'Milestone not found', status: 404 };
  }

  const existing = getProjectProgressForOwner(params.ownerToken, project.id);
  if (!existing || !existing.workspaceProjectId) {
    return {
      ok: false,
      error: 'Start the project workspace before completing milestones.',
      status: 400,
    };
  }

  const wsRes = getProjectById(
    existing.workspaceProjectId,
    params.ownerToken
  );
  if (wsRes.status !== 'OK' || !wsRes.project.isOwner) {
    return { ok: false, error: 'Workspace not found or unauthorized.', status: 403 };
  }
  const workspace = wsRes.project;

  // Server-side verification for WORKSPACE_CHECK milestones
  if (milestone.verificationType === 'WORKSPACE_CHECK') {
    for (const reqFile of milestone.requiredFiles ?? []) {
      const content = workspace.files[reqFile];
      if (!content || !content.trim()) {
        return {
          ok: false,
          error: `Milestone check failed: required file "${reqFile}" is missing or empty in your workspace.`,
          status: 400,
        };
      }
    }
    if (milestone.requiredSnippets) {
      for (const [file, snippets] of Object.entries(milestone.requiredSnippets)) {
        const content = workspace.files[file] ?? '';
        for (const snippet of snippets) {
          if (!content.toLowerCase().includes(snippet.toLowerCase())) {
            return {
              ok: false,
              error: `Milestone check failed: "${file}" must include "${snippet}".`,
              status: 400,
            };
          }
        }
      }
    }
  }

  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(params.ownerToken);
  const now = new Date().toISOString();

  db.prepare(
    `INSERT OR IGNORE INTO project_milestone_completions (
      id, owner_token_hash, project_id, milestone_id, verification_mode, completed_at
    ) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    ownerHash,
    project.id,
    milestone.id,
    milestone.verificationType,
    now
  );

  // Advance current_milestone_id to next incomplete milestone
  const updatedBeforeReward = getProjectProgressForOwner(
    params.ownerToken,
    project.id
  )!;
  const nextMilestone =
    project.milestones.find(
      (m) => !updatedBeforeReward.completedMilestoneIds.includes(m.id)
    ) ?? milestone;

  db.prepare(
    `UPDATE project_user_progress
     SET current_milestone_id = ?, updated_at = ?
     WHERE owner_token_hash = ? AND project_id = ?`
  ).run(nextMilestone.id, now, ownerHash, project.id);

  const reward = rewardLearningActivity({
    ownerToken: params.ownerToken,
    activityType: 'PROJECT_MILESTONE',
    activityId: milestone.id,
    xpAmount: XP_REWARDS.PROJECT_MILESTONE,
    idempotencyKey: `milestone:${project.id}:${milestone.id}`,
    description: `Completed milestone "${milestone.title}" in ${project.title}`,
  });

  return {
    ok: true,
    progress: getProjectProgressForOwner(params.ownerToken, project.id)!,
    reward,
  };
}

function runProjectChecks(
  project: GuidedProject,
  workspace: SavedProject,
  completedMilestoneIds: string[]
): ProjectCheckResult {
  const checks: ProjectCheckResult['checks'] = [];

  for (const file of project.requiredSubmissionFiles) {
    const content = workspace.files[file];
    const ok = Boolean(content && content.trim().length > 0);
    checks.push({
      label: `Required file: ${file}`,
      passed: ok,
      detail: ok ? 'Present and non-empty' : 'Missing or empty in workspace',
    });
  }

  const allMilestonesDone =
    completedMilestoneIds.length >= project.milestones.length;
  checks.push({
    label: `All milestones completed (${completedMilestoneIds.length}/${project.milestones.length})`,
    passed: allMilestonesDone,
    detail: allMilestonesDone
      ? 'All project milestones completed'
      : 'Complete remaining milestones before final completion',
  });

  return {
    passed: checks.every((c) => c.passed),
    checks,
    mode: 'AUTOMATED_CHECKS',
  };
}

export function submitGuidedProject(params: {
  ownerToken: string;
  slug: string;
  description: string;
  previewUrl?: string;
}):
  | {
      ok: true;
      submission: ProjectSubmissionRecord;
      progress: ProjectUserProgress;
      reward: NewlyAwardedReward | null;
    }
  | { ok: false; error: string; status: number } {
  const project = getProjectBySlug(params.slug);
  if (!project) {
    return { ok: false, error: 'Project not found', status: 404 };
  }

  const access = evaluateProjectAccess(project);
  if (!access.allowed) {
    return { ok: false, error: access.reason, status: 403 };
  }

  const existing = getProjectProgressForOwner(params.ownerToken, project.id);
  if (!existing || !existing.workspaceProjectId) {
    return {
      ok: false,
      error: 'Start the project workspace before submitting.',
      status: 400,
    };
  }

  const wsRes = getProjectById(
    existing.workspaceProjectId,
    params.ownerToken
  );
  if (wsRes.status !== 'OK' || !wsRes.project.isOwner) {
    return { ok: false, error: 'Workspace not found or unauthorized.', status: 403 };
  }
  const workspace = wsRes.project;

  const checkResult = runProjectChecks(
    project,
    workspace,
    existing.completedMilestoneIds
  );

  const reviewStatus: ProjectReviewStatus = checkResult.passed
    ? 'COMPLETED'
    : 'NEEDS_REVISION';

  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(params.ownerToken);
  const subId = `psub_${crypto.randomBytes(8).toString('hex')}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO project_submissions (
      id, owner_token_hash, project_id, workspace_project_id,
      description, preview_url, review_status, check_result_json, submitted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    subId,
    ownerHash,
    project.id,
    workspace.id,
    params.description,
    params.previewUrl || null,
    reviewStatus,
    JSON.stringify(checkResult),
    now
  );

  db.prepare(
    `UPDATE project_user_progress
     SET review_status = ?, updated_at = ?, completed_at = COALESCE(completed_at, ?)
     WHERE owner_token_hash = ? AND project_id = ?`
  ).run(
    reviewStatus,
    now,
    checkResult.passed ? now : null,
    ownerHash,
    project.id
  );

  let reward: NewlyAwardedReward | null = null;
  if (checkResult.passed) {
    const projectXp =
      project.difficulty === 'Advanced'
        ? XP_REWARDS.PROJECT_ADVANCED
        : project.difficulty === 'Intermediate'
        ? XP_REWARDS.PROJECT_INTERMEDIATE
        : XP_REWARDS.PROJECT_BEGINNER;

    reward = rewardLearningActivity({
      ownerToken: params.ownerToken,
      activityType: 'PROJECT_COMPLETE',
      activityId: project.id,
      xpAmount: projectXp,
      idempotencyKey: `project_complete:${project.id}`,
      description: `Completed guided project: ${project.title}`,
    });
  }

  return {
    ok: true,
    submission: {
      id: subId,
      projectId: project.id,
      workspaceProjectId: workspace.id,
      description: params.description,
      previewUrl: params.previewUrl || null,
      reviewStatus,
      checkResult,
      submittedAt: now,
    },
    progress: getProjectProgressForOwner(params.ownerToken, project.id)!,
    reward,
  };
}

export function listProjectSubmissionsForOwner(
  ownerToken: string,
  projectId?: string
): ProjectSubmissionRecord[] {
  const db = getPhase12Db();
  const ownerHash = hashPracticeOwner(ownerToken);

  const rows = projectId
    ? (db
        .prepare(
          `SELECT * FROM project_submissions
           WHERE owner_token_hash = ? AND project_id = ?
           ORDER BY submitted_at DESC LIMIT 25`
        )
        .all(ownerHash, projectId) as Array<{
        id: string;
        project_id: string;
        workspace_project_id: string;
        description: string;
        preview_url: string | null;
        review_status: string;
        check_result_json: string;
        submitted_at: string;
      }>)
    : (db
        .prepare(
          `SELECT * FROM project_submissions
           WHERE owner_token_hash = ?
           ORDER BY submitted_at DESC LIMIT 25`
        )
        .all(ownerHash) as Array<{
        id: string;
        project_id: string;
        workspace_project_id: string;
        description: string;
        preview_url: string | null;
        review_status: string;
        check_result_json: string;
        submitted_at: string;
      }>);

  return rows.map((r) => ({
    id: r.id,
    projectId: r.project_id,
    workspaceProjectId: r.workspace_project_id,
    description: r.description,
    previewUrl: r.preview_url,
    reviewStatus: r.review_status as ProjectReviewStatus,
    checkResult: JSON.parse(r.check_result_json) as ProjectCheckResult,
    submittedAt: r.submitted_at,
  }));
}
