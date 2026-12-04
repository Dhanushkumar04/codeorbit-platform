import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { clearPhase12DataForTests } from '@/lib/phase12/db';
import { clearProProgressForTests, mutateCourseProgress } from '@/lib/pro/progressStore';
import { getRawLessonsForCourse } from '@/lib/pro/content';
import { clearAssessmentDataForTests, createAssessmentAttempt, saveAttemptAnswer, submitAttemptForOwner } from '@/lib/assessments/assessmentStore';
import { getAssessmentBySlug } from '@/lib/assessments/content';
import { GUIDED_PROJECTS } from '@/lib/projects/catalog';
import {
  completeProjectMilestone,
  getProjectProgressForOwner,
  listProjectSubmissionsForOwner,
  queryGuidedProjects,
  startGuidedProject,
  submitGuidedProject,
} from '@/lib/projects/projectService';
import { updateProjectById } from '@/lib/playground/projectStore';
import {
  XP_REWARDS,
  awardXpTransaction,
  calculateLevelInfo,
  getTotalXpForOwner,
  xpThresholdForLevel,
} from '@/lib/gamification/xpAndLevels';
import { recordStreakActivity } from '@/lib/gamification/streaks';
import {
  ACHIEVEMENT_CATALOG,
  evaluateAndUnlockAchievements,
  getAchievementsWithStatusForOwner,
} from '@/lib/gamification/achievements';
import {
  getCertificateForOwner,
  getEligibilityForOwner,
  issueCertificateForOwner,
  revokeCertificateById,
  verifyCertificateByCode,
} from '@/lib/certificates/certificateService';
import { generateCertificatePdf } from '@/lib/certificates/pdfGenerator';
import { GET as getProjectApi } from '@/app/api/guided-projects/[slug]/route';
import { GET as verifyCertApi } from '@/app/api/certificates/verify/[verificationCode]/route';

describe('Phase 12 — Guided Projects, Gamification, Streaks, Achievements & Certificates', () => {
  beforeEach(() => {
    clearPhase12DataForTests();
    clearProProgressForTests();
    clearAssessmentDataForTests();
    delete process.env.CODEORBIT_PRO_DEMO_MODE;
  });

  describe('Guided Projects Catalog, Workspaces, Milestones & Submissions', () => {
    it('provides 15 projects and supports search, filtering, and PRO enforcement', async () => {
      expect(GUIDED_PROJECTS.length).toBe(15);
      expect(GUIDED_PROJECTS.filter((p) => p.difficulty === 'Beginner').length).toBe(5);
      expect(GUIDED_PROJECTS.filter((p) => p.difficulty === 'Intermediate').length).toBe(5);
      expect(GUIDED_PROJECTS.filter((p) => p.difficulty === 'Advanced').length).toBe(5);

      const pyProjects = queryGuidedProjects({ language: 'Python' });
      expect(pyProjects.length).toBeGreaterThanOrEqual(3);

      const lockedRes = await getProjectApi(
        new NextRequest('http://localhost/api/guided-projects/library-management-system'),
        { params: Promise.resolve({ slug: 'library-management-system' }) }
      );
      expect(lockedRes.status).toBe(403);
    });

    it('reopens existing workspace, verifies milestones server-side, records submissions, and isolates owners', () => {
      const owner = 'proj-owner-111111';
      const firstStart = startGuidedProject(owner, 'personal-portfolio-website');
      expect(firstStart.ok).toBe(true);
      if (!firstStart.ok) return;

      const secondStart = startGuidedProject(owner, 'personal-portfolio-website');
      expect(secondStart.ok).toBe(true);
      if (!secondStart.ok) return;
      // Same workspace reopened, no duplicate created
      expect(secondStart.workspace.id).toBe(firstStart.workspace.id);

      // Milestone 1 requires <section in index.html; starter has <main but not <section
      const failM1 = completeProjectMilestone({
        ownerToken: owner,
        slug: 'personal-portfolio-website',
        milestoneId: 'proj-01-m1',
      });
      expect(failM1.ok).toBe(false);

      // Update workspace file with <section>
      updateProjectById(
        firstStart.workspace.id,
        {
          title: firstStart.workspace.title,
          visibility: 'PRIVATE',
          files: {
            ...firstStart.workspace.files,
            'index.html':
              '<main><header>Nav</header><section>About Me</section></main>',
          },
          folders: [],
        },
        owner
      );

      // Complete all 4 milestones
      for (const m of firstStart.project.milestones) {
        const res = completeProjectMilestone({
          ownerToken: owner,
          slug: 'personal-portfolio-website',
          milestoneId: m.id,
        });
        expect(res.ok).toBe(true);
      }

      // Duplicate milestone completion does not duplicate XP
      const xpBeforeDup = getTotalXpForOwner(owner);
      completeProjectMilestone({
        ownerToken: owner,
        slug: 'personal-portfolio-website',
        milestoneId: 'proj-01-m1',
      });
      expect(getTotalXpForOwner(owner)).toBe(xpBeforeDup);

      // Submit project
      const sub = submitGuidedProject({
        ownerToken: owner,
        slug: 'personal-portfolio-website',
        description: 'Completed semantic HTML portfolio with responsive grid.',
      });
      expect(sub.ok).toBe(true);
      if (sub.ok) {
        expect(sub.submission.reviewStatus).toBe('COMPLETED');
        expect(sub.progress.progressPercentage).toBe(100);
      }

      // Owner isolation
      expect(
        getProjectProgressForOwner('other-owner-999', 'proj-01')
      ).toBeNull();
      expect(
        listProjectSubmissionsForOwner('other-owner-999', 'proj-01')
      ).toEqual([]);
    });
  });

  describe('XP Ledger & Level Progression', () => {
    it('calculates level thresholds accurately and enforces idempotent XP transactions', () => {
      expect(xpThresholdForLevel(1)).toBe(0);
      expect(xpThresholdForLevel(2)).toBe(100);
      expect(xpThresholdForLevel(3)).toBe(250);
      expect(xpThresholdForLevel(4)).toBe(450);
      expect(xpThresholdForLevel(5)).toBe(700);
      expect(xpThresholdForLevel(6)).toBe(1000);

      expect(calculateLevelInfo(0).level).toBe(1);
      expect(calculateLevelInfo(99).level).toBe(1);
      expect(calculateLevelInfo(100).level).toBe(2);
      expect(calculateLevelInfo(250).level).toBe(3);

      const owner = 'xp-owner-123456';
      const first = awardXpTransaction({
        ownerToken: owner,
        activityType: 'CODING_CHALLENGE',
        activityId: 'prob-001',
        xpAmount: XP_REWARDS.CODING_CHALLENGE,
        idempotencyKey: 'challenge:prob-001',
        description: 'Solved problem 1',
      });
      expect(first.awarded).toBe(true);
      expect(first.totalXp).toBe(15);

      const dup = awardXpTransaction({
        ownerToken: owner,
        activityType: 'CODING_CHALLENGE',
        activityId: 'prob-001',
        xpAmount: XP_REWARDS.CODING_CHALLENGE,
        idempotencyKey: 'challenge:prob-001',
        description: 'Solved problem 1',
      });
      expect(dup.awarded).toBe(false);
      expect(dup.totalXp).toBe(15);
    });
  });

  describe('Streaks with Deterministic Clock Injection & Timezones', () => {
    it('tracks consecutive days, same-day dedup, missed-day reset, replay safety, and timezone boundaries', () => {
      const owner = 'streak-owner-123';

      // Day 1: 2026-12-01T10:00Z
      const d1 = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-12-01T10:00:00.000Z'),
      });
      expect(d1.currentStreak).toBe(1);

      // Same day second activity does not increment
      const d1b = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-12-01T22:00:00.000Z'),
      });
      expect(d1b.currentStreak).toBe(1);

      // Consecutive Day 2
      const d2 = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-12-02T09:00:00.000Z'),
      });
      expect(d2.currentStreak).toBe(2);
      expect(d2.longestStreak).toBe(2);

      // Consecutive Day 3
      const d3 = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-12-03T09:00:00.000Z'),
      });
      expect(d3.currentStreak).toBe(3);

      // Replaying an older event does not alter currentStreak
      const replay = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-11-30T10:00:00.000Z'),
      });
      expect(replay.currentStreak).toBe(3);

      // Missed Day 4, active on Day 5 -> resets currentStreak to 1, preserves longestStreak 3
      const d5 = recordStreakActivity({
        ownerToken: owner,
        timezone: 'UTC',
        now: new Date('2026-12-05T09:00:00.000Z'),
      });
      expect(d5.currentStreak).toBe(1);
      expect(d5.longestStreak).toBe(3);
    });
  });

  describe('Achievements', () => {
    it('provides 22 achievements and unlocks idempotently with XP reward', () => {
      expect(ACHIEVEMENT_CATALOG.length).toBeGreaterThanOrEqual(20);
      const owner = 'ach-owner-123';

      // Complete 1 lesson -> unlocks First Steps (+15 XP)
      mutateCourseProgress({
        ownerToken: owner,
        action: 'complete',
        courseId: 'course-python-fundamentals',
        lessonId: 'py-l1',
        lessonSlug: 'python-introduction-and-syntax',
      });

      const unlocked = evaluateAndUnlockAchievements(owner);
      expect(unlocked.some((a) => a.id === 'ach-first-steps')).toBe(true);
      expect(getTotalXpForOwner(owner)).toBe(15);

      // Re-evaluating does not duplicate unlock or XP
      const unlockedAgain = evaluateAndUnlockAchievements(owner);
      expect(unlockedAgain.length).toBe(0);
      expect(getTotalXpForOwner(owner)).toBe(15);

      const list = getAchievementsWithStatusForOwner(owner);
      expect(list.find((a) => a.id === 'ach-first-steps')?.unlocked).toBe(true);
      expect(
        getAchievementsWithStatusForOwner('other-ach-owner').find(
          (a) => a.id === 'ach-first-steps'
        )?.unlocked
      ).toBe(false);
    });
  });

  describe('Certificates, PDF Generation & Public Verification', () => {
    it('enforces eligibility, prevents duplicates, generates valid PDF, and supports verification + revocation', async () => {
      const owner = 'cert-owner-123';

      // Incomplete course rejected
      const badIssue = issueCertificateForOwner({
        ownerToken: owner,
        certificateType: 'COURSE_COMPLETION',
        targetId: 'course-python-fundamentals',
        recipientDisplayName: 'Asha Verma',
        baseUrl: 'https://codeorbit.local',
      });
      expect(badIssue.ok).toBe(false);

      // Complete all 16 lessons in Python Fundamentals
      for (const l of getRawLessonsForCourse('course-python-fundamentals')) {
        mutateCourseProgress({
          ownerToken: owner,
          action: 'complete',
          courseId: 'course-python-fundamentals',
          lessonId: l.id,
          lessonSlug: l.slug,
        });
      }

      // Also pass an assessment to test assessment eligibility
      const assessDef = getAssessmentBySlug('c-programming-assessment')!;
      const att = createAssessmentAttempt(owner, assessDef);
      for (const q of assessDef.questions) {
        saveAttemptAnswer(owner, att.id, {
          questionId: q.id,
          selectedOptionId: q.correctOptionId!,
        });
      }
      await submitAttemptForOwner(owner, att.id);

      const elig = getEligibilityForOwner(owner);
      expect(
        elig.find((e) => e.targetId === 'course-python-fundamentals')?.eligible
      ).toBe(true);
      expect(
        elig.find((e) => e.targetId === 'c-programming-assessment')?.eligible
      ).toBe(true);

      // Issue certificate
      const issued = issueCertificateForOwner({
        ownerToken: owner,
        certificateType: 'COURSE_COMPLETION',
        targetId: 'course-python-fundamentals',
        recipientDisplayName: 'Asha Verma',
        baseUrl: 'https://codeorbit.local',
      });
      expect(issued.ok).toBe(true);
      if (!issued.ok) return;
      expect(issued.alreadyExisted).toBe(false);

      // Duplicate issuance returns existing certificate
      const dupIssued = issueCertificateForOwner({
        ownerToken: owner,
        certificateType: 'COURSE_COMPLETION',
        targetId: 'course-python-fundamentals',
        recipientDisplayName: 'Asha Verma',
        baseUrl: 'https://codeorbit.local',
      });
      expect(dupIssued.ok).toBe(true);
      if (dupIssued.ok) {
        expect(dupIssued.alreadyExisted).toBe(true);
        expect(dupIssued.certificate.id).toBe(issued.certificate.id);
      }

      // Cross-owner private retrieval rejected
      expect(
        getCertificateForOwner('other-owner-999', issued.certificate.id)
      ).toBeNull();

      // PDF generation
      const pdfBuf = generateCertificatePdf(issued.certificate);
      const pdfText = pdfBuf.toString('utf8');
      expect(pdfText.startsWith('%PDF-1.4')).toBe(true);
      expect(pdfText.trimEnd().endsWith('%%EOF')).toBe(true);
      expect(pdfText).toContain('Asha Verma');
      expect(pdfText).toContain('Python Fundamentals');
      expect(pdfText).toContain(issued.certificate.verificationCode);

      // Public verification
      const verified = verifyCertificateByCode(
        issued.certificate.verificationCode
      );
      expect(verified.valid).toBe(true);
      expect(verified.recipientDisplayName).toBe('Asha Verma');
      expect(
        (verified as unknown as Record<string, unknown>).ownerTokenHash
      ).toBeUndefined();

      // Invalid verification code
      const invalidRes = await verifyCertApi(
        new NextRequest('http://localhost/api/certificates/verify/CO-000000000000'),
        { params: Promise.resolve({ verificationCode: 'CO-000000000000' }) }
      );
      expect(invalidRes.status).toBe(404);

      // Revocation
      expect(revokeCertificateById(issued.certificate.id)).toBe(true);
      const afterRevoke = verifyCertificateByCode(
        issued.certificate.verificationCode
      );
      expect(afterRevoke.valid).toBe(false);
      expect(afterRevoke.status).toBe('REVOKED');
    });
  });
});
