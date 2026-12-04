import { beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import {
  getAuthorizedLesson,
  getCourseDetailBySlug,
  getCourses,
  getLearningPathBySlug,
  getLearningPaths,
} from '@/lib/pro/content';
import {
  evaluateCourseAccess,
  evaluateLessonAccess,
  isProDemoModeActive,
} from '@/lib/pro/entitlements';
import {
  clearProProgressForTests,
  computeLearningPathProgress,
  getAllCourseProgressForOwner,
  mutateCourseProgress,
} from '@/lib/pro/progressStore';
import { GET as getPathsApi } from '@/app/api/pro/paths/route';
import { GET as getPathDetailApi } from '@/app/api/pro/paths/[slug]/route';
import { GET as getCoursesApi } from '@/app/api/pro/courses/route';
import { GET as getCourseDetailApi } from '@/app/api/pro/courses/[slug]/route';
import { GET as getLessonApi } from '@/app/api/pro/courses/[slug]/lessons/[lessonSlug]/route';
import {
  GET as getProgressApi,
  POST as postProgressApi,
  PATCH as patchProgressApi,
} from '@/app/api/pro/progress/route';

describe('Phase 10 — Learning Paths, Courses, Progress & Entitlements', () => {
  beforeEach(() => {
    clearProProgressForTests();
    delete process.env.CODEORBIT_PRO_DEMO_MODE;
  });

  describe('Learning Paths', () => {
    it('provides at least 6 learning paths with ordered courses', () => {
      const paths = getLearningPaths();
      expect(paths.length).toBeGreaterThanOrEqual(6);

      const slugs = paths.map((p) => p.slug);
      expect(slugs).toContain('python-developer');
      expect(slugs).toContain('full-stack-web-developer');
      expect(slugs).toContain('data-analyst');
      expect(slugs).toContain('cpp-programmer');
      expect(slugs).toContain('java-developer');
      expect(slugs).toContain('javascript-developer');

      const pythonPath = getLearningPathBySlug('python-developer');
      expect(pythonPath).not.toBeNull();
      expect(pythonPath!.courses.length).toBe(6);
      expect(pythonPath!.courses[0].slug).toBe('python-fundamentals');
    });

    it('returns null for unknown learning path slug', () => {
      expect(getLearningPathBySlug('non-existent-path')).toBeNull();
    });
  });

  describe('Premium Courses & Content Inventory', () => {
    it('provides 12+ course records and 3 complete courses with 48+ lessons', () => {
      const courses = getCourses();
      expect(courses.length).toBeGreaterThanOrEqual(12);

      const completeCourses = courses.filter(
        (c) => c.contentStatus === 'COMPLETE'
      );
      expect(completeCourses.length).toBeGreaterThanOrEqual(3);

      let totalCompleteLessons = 0;
      for (const c of completeCourses) {
        expect(c.moduleCount).toBeGreaterThanOrEqual(4);
        expect(c.lessonCount).toBeGreaterThanOrEqual(16);
        totalCompleteLessons += c.lessonCount;

        const detail = getCourseDetailBySlug(c.slug);
        expect(detail).not.toBeNull();
        expect(detail!.modules.map((m) => m.order)).toEqual([1, 2, 3, 4]);
      }
      expect(totalCompleteLessons).toBeGreaterThanOrEqual(48);
    });

    it('filters and searches courses case-insensitively', () => {
      const jsCourses = getCourses({ q: 'javascript', language: 'JavaScript' });
      expect(jsCourses.length).toBeGreaterThanOrEqual(1);
      expect(
        jsCourses.some((c) => c.slug === 'javascript-fundamentals')
      ).toBe(true);

      const completeOnly = getCourses({ availability: 'complete' });
      expect(completeOnly.length).toBe(3);

      const empty = getCourses({ q: 'zzzz-nonexistent-topic-999' });
      expect(empty).toEqual([]);
    });
  });

  describe('Entitlements & Server-Side Redaction', () => {
    it('allows FREE and PRO_PREVIEW lessons, and locks PRO lessons', () => {
      const pyCourse = getCourseDetailBySlug('python-fundamentals')!;
      expect(evaluateCourseAccess(pyCourse.course).accessLevel).toBe('FREE');

      const pyLesson = getAuthorizedLesson(
        'python-fundamentals',
        'python-introduction-and-syntax'
      )!;
      expect(pyLesson.entitlement.allowed).toBe(true);
      expect(pyLesson.lesson).not.toBeNull();

      const jsPreview = getAuthorizedLesson(
        'javascript-fundamentals',
        'js-execution-and-console'
      )!;
      expect(jsPreview.entitlement.allowed).toBe(true);
      expect(jsPreview.entitlement.accessLevel).toBe('PRO_PREVIEW');
      expect(jsPreview.lesson).not.toBeNull();

      const jsLocked = getAuthorizedLesson(
        'javascript-fundamentals',
        'closures-and-lexical-scope'
      )!;
      expect(jsLocked.entitlement.allowed).toBe(false);
      expect(jsLocked.entitlement.accessLevel).toBe('PRO_LOCKED');
      expect(jsLocked.lesson).toBeNull();
    });

    it('supports PRO_DEMO_ACCESS in non-production when explicitly enabled', () => {
      expect(isProDemoModeActive()).toBe(false);
      const decision = evaluateLessonAccess(
        { accessLevel: 'PRO' },
        { accessLevel: 'PRO', previewEnabled: false },
        { demoMode: true }
      );
      expect(decision.allowed).toBe(true);
      expect(decision.accessLevel).toBe('PRO_DEMO_ACCESS');
    });
  });

  describe('Progress Tracking & Idempotency', () => {
    it('tracks course & path progress accurately and ignores duplicate completions', () => {
      const owner = 'test-owner-token-12345';
      const first = mutateCourseProgress({
        ownerToken: owner,
        action: 'complete',
        courseId: 'course-python-fundamentals',
        lessonId: 'py-l1',
        lessonSlug: 'python-introduction-and-syntax',
      });
      expect(first.completedLessonIds).toEqual(['py-l1']);
      expect(first.progressPercentage).toBe(Math.round((1 / 16) * 100));

      // Duplicate completion must not duplicate IDs or exceed bounds
      const duplicate = mutateCourseProgress({
        ownerToken: owner,
        action: 'complete',
        courseId: 'course-python-fundamentals',
        lessonId: 'py-l1',
        lessonSlug: 'python-introduction-and-syntax',
      });
      expect(duplicate.completedLessonIds).toEqual(['py-l1']);
      expect(duplicate.progressPercentage).toBe(Math.round((1 / 16) * 100));

      // Path progress is calculated from total lessons in path courses
      const allProgress = getAllCourseProgressForOwner(owner);
      const pathSummary = computeLearningPathProgress(
        'path-python-developer',
        allProgress
      );
      expect(pathSummary.completedLessonCount).toBe(1);
      expect(pathSummary.totalLessonCount).toBe(16);
      expect(pathSummary.progressPercentage).toBe(Math.round((1 / 16) * 100));

      // Isolates another owner
      expect(getAllCourseProgressForOwner('other-owner-99999')).toEqual([]);
    });
  });

  describe('PRO HTTP API Routes', () => {
    it('serves paths and courses APIs and rejects invalid slugs', async () => {
      const pathsRes = await getPathsApi(
        new NextRequest('http://localhost/api/pro/paths?q=python')
      );
      expect(pathsRes.status).toBe(200);
      const pathsData = await pathsRes.json();
      expect(pathsData.paths.length).toBeGreaterThanOrEqual(1);

      const missingPathRes = await getPathDetailApi(
        new NextRequest('http://localhost/api/pro/paths/unknown-path'),
        { params: Promise.resolve({ slug: 'unknown-path' }) }
      );
      expect(missingPathRes.status).toBe(404);

      const coursesRes = await getCoursesApi(
        new NextRequest('http://localhost/api/pro/courses?language=SQL')
      );
      expect(coursesRes.status).toBe(200);
      const coursesData = await coursesRes.json();
      expect(coursesData.courses.length).toBeGreaterThanOrEqual(1);

      const courseRes = await getCourseDetailApi(
        new NextRequest('http://localhost/api/pro/courses/python-fundamentals'),
        { params: Promise.resolve({ slug: 'python-fundamentals' }) }
      );
      expect(courseRes.status).toBe(200);
    });

    it('enforces server-side 403 on locked lesson API without leaking body', async () => {
      const lockedRes = await getLessonApi(
        new NextRequest(
          'http://localhost/api/pro/courses/javascript-fundamentals/lessons/closures-and-lexical-scope'
        ),
        {
          params: Promise.resolve({
            slug: 'javascript-fundamentals',
            lessonSlug: 'closures-and-lexical-scope',
          }),
        }
      );
      expect(lockedRes.status).toBe(403);
      const payload = await lockedRes.json();
      expect(payload.lesson).toBeUndefined();
      expect(payload.entitlement.accessLevel).toBe('PRO_LOCKED');
    });

    it('persists and validates progress via /api/pro/progress', async () => {
      const badReq = new NextRequest('http://localhost/api/pro/progress', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'complete', courseId: 'unknown-course' }),
      });
      const badRes = await postProgressApi(badReq);
      expect(badRes.status).toBe(400);

      const goodReq = new NextRequest('http://localhost/api/pro/progress', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-owner-token': 'owner-token-test-abc123',
        },
        body: JSON.stringify({
          action: 'complete',
          courseId: 'course-python-fundamentals',
          lessonId: 'py-l1',
          lessonSlug: 'python-introduction-and-syntax',
        }),
      });
      const goodRes = await postProgressApi(goodReq);
      expect(goodRes.status).toBe(200);
      const goodData = await goodRes.json();
      expect(goodData.progress.completedLessonIds).toEqual(['py-l1']);

      const patchReq = new NextRequest('http://localhost/api/pro/progress', {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          'x-owner-token': 'owner-token-test-abc123',
        },
        body: JSON.stringify({
          action: 'visit',
          courseId: 'course-python-fundamentals',
          lessonId: 'py-l2',
          lessonSlug: 'variables-and-data-types',
        }),
      });
      const patchRes = await patchProgressApi(patchReq);
      expect(patchRes.status).toBe(200);

      const getReq = new NextRequest(
        'http://localhost/api/pro/progress?courseId=course-python-fundamentals',
        {
          headers: { 'x-owner-token': 'owner-token-test-abc123' },
        }
      );
      const getRes = await getProgressApi(getReq);
      expect(getRes.status).toBe(200);
      const getData = await getRes.json();
      expect(getData.progress.lastAccessedLessonSlug).toBe(
        'variables-and-data-types'
      );
    });
  });
});
