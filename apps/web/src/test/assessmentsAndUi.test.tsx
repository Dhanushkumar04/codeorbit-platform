import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { NextRequest } from 'next/server';
import {
  clearAssessmentDataForTests,
  createAssessmentAttempt,
  getAttemptForOwner,
  getAttemptResultForOwner,
  saveAttemptAnswer,
  submitAttemptForOwner,
} from '@/lib/assessments/assessmentStore';
import {
  getAssessmentBySlug,
  getAssessmentCatalog,
  sanitizeQuestionsForAttempt,
} from '@/lib/assessments/content';
import { getPracticeDb, clearPracticeDataForTests } from '@/lib/practice/practiceStore';
import { getTopicSummaries, queryProblems } from '@/lib/practice/problems';
import { PracticeCatalogClient } from '@/components/practice/PracticeCatalogClient';
import { AssessmentsCatalogClient } from '@/components/assessments/AssessmentsCatalogClient';
import { GET as getAssessmentApi } from '@/app/api/assessments/[slug]/route';
import { POST as createAttemptApi } from '@/app/api/assessments/[slug]/attempts/route';
import { POST as submitAttemptApi } from '@/app/api/assessments/attempts/[attemptId]/submit/route';

vi.mock('next/navigation', () => ({
  usePathname: () => '/practice',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe('Phase 11 — Assessments, Timing Security & Practice UI', () => {
  beforeEach(() => {
    clearPracticeDataForTests();
    clearAssessmentDataForTests();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      })
    );
  });

  describe('Assessments & Server-Side Integrity', () => {
    it('lists 10 assessments (8 published, 2 upcoming) and strips answer keys before submission', async () => {
      const catalog = getAssessmentCatalog();
      expect(catalog.length).toBe(10);
      expect(catalog.filter((a) => a.status === 'PUBLISHED').length).toBe(8);

      const pyDef = getAssessmentBySlug('python-fundamentals-assessment')!;
      const publicQuestions = sanitizeQuestionsForAttempt(pyDef);
      for (const q of publicQuestions) {
        expect((q as unknown as Record<string, unknown>).correctOptionId).toBeUndefined();
        expect((q as unknown as Record<string, unknown>).explanation).toBeUndefined();
      }

      const apiRes = await getAssessmentApi(
        new NextRequest('http://localhost/api/assessments/python-fundamentals-assessment'),
        { params: Promise.resolve({ slug: 'python-fundamentals-assessment' }) }
      );
      expect(apiRes.status).toBe(200);
      const data = await apiRes.json();
      expect(data.questions[0].correctOptionId).toBeUndefined();

      const proRes = await getAssessmentApi(
        new NextRequest('http://localhost/api/assessments/data-structures-assessment'),
        { params: Promise.resolve({ slug: 'data-structures-assessment' }) }
      );
      expect(proRes.status).toBe(403);
    });

    it('scores attempts deterministically, enforces immutability, and isolates owners', async () => {
      const pyDef = getAssessmentBySlug('python-fundamentals-assessment')!;
      const owner = 'assess-owner-111111';
      const attempt = createAssessmentAttempt(owner, pyDef);

      // Answer first 5 correctly (correctOptionId from pyDef)
      for (let i = 0; i < 5; i += 1) {
        const q = pyDef.questions[i];
        const saved = saveAttemptAnswer(owner, attempt.id, {
          questionId: q.id,
          selectedOptionId: q.correctOptionId!,
          markedForReview: i === 0,
        });
        expect(saved.ok).toBe(true);
      }

      // Another owner cannot access or submit
      expect(await getAttemptForOwner('other-owner-222222', attempt.id)).toBeNull();

      const submitted = await submitAttemptForOwner(owner, attempt.id);
      expect(submitted.ok).toBe(true);
      if (submitted.ok) {
        expect(submitted.result.score).toBe(5);
        expect(submitted.result.maxScore).toBe(8);
        expect(submitted.result.percentage).toBe(63);
        expect(submitted.result.passed).toBe(true);
      }

      // Submitted attempts are immutable
      const afterSubmitSave = saveAttemptAnswer(owner, attempt.id, {
        questionId: pyDef.questions[0].id,
        selectedOptionId: 'a',
      });
      expect(afterSubmitSave.ok).toBe(false);
      if (!afterSubmitSave.ok) {
        expect(afterSubmitSave.status).toBe(409);
      }

      expect(getAttemptResultForOwner('other-owner-222222', attempt.id)).toBeNull();
    });

    it('enforces server-side deadline expiration on expired attempts', async () => {
      const createReq = new NextRequest(
        'http://localhost/api/assessments/c-programming-assessment/attempts',
        {
          method: 'POST',
          headers: { 'x-owner-token': 'deadline-owner-123' },
        }
      );
      const createRes = await createAttemptApi(createReq, {
        params: Promise.resolve({ slug: 'c-programming-assessment' }),
      });
      expect(createRes.status).toBe(201);
      const { attempt } = await createRes.json();

      // Simulate past deadline directly in DB
      const db = getPracticeDb();
      db.prepare('UPDATE assessment_attempts SET deadline_at = ? WHERE id = ?').run(
        '2020-01-01T00:00:00.000Z',
        attempt.id
      );

      const lateSave = saveAttemptAnswer('deadline-owner-123', attempt.id, {
        questionId: 'c-q1',
        selectedOptionId: 'b',
      });
      expect(lateSave.ok).toBe(false);

      const submitReq = new NextRequest(
        `http://localhost/api/assessments/attempts/${attempt.id}/submit`,
        {
          method: 'POST',
          headers: { 'x-owner-token': 'deadline-owner-123' },
        }
      );
      const submitRes = await submitAttemptApi(submitReq, {
        params: Promise.resolve({ attemptId: attempt.id }),
      });
      expect(submitRes.status).toBe(200);
      const submitData = await submitRes.json();
      expect(submitData.result.status).toBe('EXPIRED');
    });
  });

  describe('Practice & Assessments UI Components', () => {
    it('renders PracticeCatalogClient with 100 problems and filters', () => {
      const problems = queryProblems();
      const topics = getTopicSummaries();
      render(
        <PracticeCatalogClient
          problems={problems}
          topics={topics}
          initialProgress={{
            totalProblems: 100,
            solvedProblemIds: [],
            attemptedProblemIds: [],
            bookmarkedProblemIds: [],
            solvedCount: 0,
            attemptedCount: 0,
            easySolved: 0,
            easyTotal: 40,
            mediumSolved: 0,
            mediumTotal: 40,
            hardSolved: 0,
            hardTotal: 20,
            totalSubmissions: 0,
            acceptedSubmissions: 0,
            acceptanceRate: 0,
          }}
        />
      );

      expect(screen.getByText(/Coding Challenges & Practice/i)).toBeInTheDocument();
      expect(screen.getByText(/1\. Sum of Two Integers/i)).toBeInTheDocument();

      const search = screen.getByLabelText('Search problems');
      fireEvent.change(search, { target: { value: 'Dijkstra' } });
      expect(screen.getByText(/83\. Dijkstra Shortest Path/i)).toBeInTheDocument();
      expect(screen.queryByText(/1\. Sum of Two Integers/i)).not.toBeInTheDocument();
    });

    it('renders AssessmentsCatalogClient and filters by type', () => {
      render(<AssessmentsCatalogClient assessments={getAssessmentCatalog()} />);

      expect(screen.getByText('Python Fundamentals Assessment')).toBeInTheDocument();
      expect(screen.getByText('Data Structures Assessment')).toBeInTheDocument();

      const typeSelect = screen.getByLabelText('Filter by assessment type');
      fireEvent.change(typeSelect, { target: { value: 'MIXED' } });
      expect(screen.getByText('Data Structures Assessment')).toBeInTheDocument();
      expect(
        screen.queryByText('Python Fundamentals Assessment')
      ).not.toBeInTheDocument();
    });
  });
});
