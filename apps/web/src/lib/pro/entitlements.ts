import {
  Course,
  CourseLesson,
  EntitlementDecision,
  LearningPath,
} from '@codeorbit/shared';

export interface EntitlementContext {
  /**
   * Server-side demo mode flag for local development and automated testing.
   * Never populated from client-controlled headers, query parameters, or localStorage.
   */
  demoMode?: boolean;
}

/**
 * Evaluates whether server-side PRO demo mode is active.
 * Strictly disabled in production builds.
 */
export function isProDemoModeActive(context?: EntitlementContext): boolean {
  if (process.env.NODE_ENV === 'production') {
    return false;
  }
  if (typeof context?.demoMode === 'boolean') {
    return context.demoMode;
  }
  return process.env.CODEORBIT_PRO_DEMO_MODE === 'true';
}

export function evaluateCourseAccess(
  course: Pick<Course, 'accessLevel' | 'previewEnabled'>,
  context?: EntitlementContext
): EntitlementDecision {
  const demoModeActive = isProDemoModeActive(context);

  if (course.accessLevel === 'FREE') {
    return {
      allowed: true,
      accessLevel: 'FREE',
      reason: 'This course is freely accessible.',
      requiresPro: false,
      demoModeActive,
    };
  }

  if (demoModeActive) {
    return {
      allowed: true,
      accessLevel: 'PRO_DEMO_ACCESS',
      reason: 'Accessible via local development PRO demo entitlement.',
      requiresPro: true,
      demoModeActive: true,
    };
  }

  if (course.previewEnabled) {
    return {
      allowed: true,
      accessLevel: 'PRO_PREVIEW',
      reason:
        'Course overview and designated preview lessons are open without PRO. Full lessons require CodeOrbit PRO.',
      requiresPro: true,
      demoModeActive: false,
    };
  }

  return {
    allowed: false,
    accessLevel: 'PRO_LOCKED',
    reason: 'This premium course requires an active CodeOrbit PRO entitlement.',
    requiresPro: true,
    demoModeActive: false,
  };
}

export function evaluateLessonAccess(
  course: Pick<Course, 'accessLevel'>,
  lesson: Pick<CourseLesson, 'accessLevel' | 'previewEnabled'>,
  context?: EntitlementContext
): EntitlementDecision {
  const demoModeActive = isProDemoModeActive(context);

  if (course.accessLevel === 'FREE' || lesson.accessLevel === 'FREE') {
    return {
      allowed: true,
      accessLevel: 'FREE',
      reason: 'Free lesson access granted.',
      requiresPro: false,
      demoModeActive,
    };
  }

  if (lesson.accessLevel === 'PRO_PREVIEW' || lesson.previewEnabled) {
    return {
      allowed: true,
      accessLevel: 'PRO_PREVIEW',
      reason: 'Free preview lesson access granted.',
      requiresPro: true,
      demoModeActive,
    };
  }

  if (demoModeActive) {
    return {
      allowed: true,
      accessLevel: 'PRO_DEMO_ACCESS',
      reason: 'Full PRO lesson access granted via local development demo entitlement.',
      requiresPro: true,
      demoModeActive: true,
    };
  }

  return {
    allowed: false,
    accessLevel: 'PRO_LOCKED',
    reason:
      'This lesson is part of CodeOrbit PRO. Preview lessons are open to browse, while full lessons require a PRO entitlement.',
    requiresPro: true,
    demoModeActive: false,
  };
}

export function evaluateLearningPathAccess(
  _path: Pick<LearningPath, 'id'>,
  courses: Array<Pick<Course, 'accessLevel' | 'previewEnabled'>>,
  context?: EntitlementContext
): EntitlementDecision {
  const demoModeActive = isProDemoModeActive(context);

  if (demoModeActive) {
    return {
      allowed: true,
      accessLevel: 'PRO_DEMO_ACCESS',
      reason: 'Learning path unlocked via local development PRO demo entitlement.',
      requiresPro: true,
      demoModeActive: true,
    };
  }

  const hasAnyFreeOrPreview = courses.some(
    (c) => c.accessLevel === 'FREE' || c.previewEnabled
  );

  if (hasAnyFreeOrPreview) {
    return {
      allowed: true,
      accessLevel: 'PRO_PREVIEW',
      reason:
        'Learning path roadmap and preview lessons are accessible. Full path access requires CodeOrbit PRO.',
      requiresPro: true,
      demoModeActive: false,
    };
  }

  return {
    allowed: false,
    accessLevel: 'PRO_LOCKED',
    reason: 'This learning path requires CodeOrbit PRO.',
    requiresPro: true,
    demoModeActive: false,
  };
}
