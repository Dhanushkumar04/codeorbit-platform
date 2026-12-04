import {
  Course,
  CourseCatalogItem,
  CourseLesson,
  CourseLessonSummary,
  CourseModule,
  EntitlementDecision,
  LearningPath,
  LearningPathCatalogItem,
  ProCoursesQuery,
  ProPathsQuery,
} from '@codeorbit/shared';
import {
  EntitlementContext,
  evaluateCourseAccess,
  evaluateLearningPathAccess,
  evaluateLessonAccess,
} from '../entitlements';
import { COURSE_MODULES, COURSES } from './courses';
import { JS_COURSE_LESSONS } from './jsCourseLessons';
import { LEARNING_PATHS, LEARNING_PATH_COURSES } from './paths';
import { PYTHON_COURSE_LESSONS } from './pythonCourseLessons';
import { SQL_COURSE_LESSONS } from './sqlCourseLessons';

const ALL_LESSONS: CourseLesson[] = [
  ...PYTHON_COURSE_LESSONS,
  ...JS_COURSE_LESSONS,
  ...SQL_COURSE_LESSONS,
];

function matchesDurationBucket(hours: number, duration?: string): boolean {
  if (!duration || duration === 'all') return true;
  if (duration === 'short') return hours <= 6;
  if (duration === 'medium') return hours > 6 && hours <= 12;
  if (duration === 'long') return hours > 12;
  return true;
}

function matchesPathDurationBucket(hours: number, duration?: string): boolean {
  if (!duration || duration === 'all') return true;
  if (duration === 'short') return hours <= 45;
  if (duration === 'medium') return hours > 45 && hours <= 55;
  if (duration === 'long') return hours > 55;
  return true;
}

export function getCourseById(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getModulesForCourse(courseId: string): CourseModule[] {
  return COURSE_MODULES.filter((m) => m.courseId === courseId).sort(
    (a, b) => a.order - b.order
  );
}

export function getRawLessonsForCourse(courseId: string): CourseLesson[] {
  return ALL_LESSONS.filter((l) => l.courseId === courseId).sort(
    (a, b) => a.order - b.order
  );
}

export function getLessonById(lessonId: string): CourseLesson | undefined {
  return ALL_LESSONS.find((l) => l.id === lessonId);
}

export function toLessonSummary(
  course: Course,
  lesson: CourseLesson,
  context?: EntitlementContext
): CourseLessonSummary {
  const decision = evaluateLessonAccess(course, lesson, context);
  return {
    id: lesson.id,
    courseId: lesson.courseId,
    moduleId: lesson.moduleId,
    slug: lesson.slug,
    title: lesson.title,
    lessonType: lesson.lessonType,
    estimatedMinutes: lesson.estimatedMinutes,
    accessLevel: lesson.accessLevel,
    previewEnabled: lesson.previewEnabled,
    order: lesson.order,
    effectiveAccess: decision.accessLevel,
  };
}

export function toCourseCatalogItem(
  course: Course,
  context?: EntitlementContext
): CourseCatalogItem {
  const modules = getModulesForCourse(course.id);
  const lessons = getRawLessonsForCourse(course.id);
  const decision = evaluateCourseAccess(course, context);

  return {
    ...course,
    moduleCount: modules.length,
    lessonCount: lessons.length,
    previewLessonCount: lessons.filter(
      (l) => l.accessLevel === 'FREE' || l.accessLevel === 'PRO_PREVIEW' || l.previewEnabled
    ).length,
    effectiveAccess: decision.accessLevel,
  };
}

export function getCourses(
  query: ProCoursesQuery = {},
  context?: EntitlementContext
): CourseCatalogItem[] {
  const q = query.q?.trim().toLowerCase() ?? '';
  const lang = query.language?.trim().toLowerCase() ?? '';
  const diff = query.difficulty?.trim().toLowerCase() ?? '';
  const cat = query.category?.trim().toLowerCase() ?? '';
  const availability = query.availability ?? 'all';
  const sort = query.sort ?? 'relevance';

  const filtered = COURSES.filter((course) => {
    if (q) {
      const haystack = [
        course.title,
        course.description,
        course.language,
        course.category,
        ...course.skills,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (lang && lang !== 'all' && course.language.toLowerCase() !== lang) {
      return false;
    }

    if (diff && diff !== 'all' && course.difficulty.toLowerCase() !== diff) {
      return false;
    }

    if (cat && cat !== 'all' && course.category.toLowerCase() !== cat) {
      return false;
    }

    if (!matchesDurationBucket(course.estimatedHours, query.duration)) {
      return false;
    }

    if (availability === 'complete' && course.contentStatus !== 'COMPLETE') {
      return false;
    }
    if (availability === 'preview' && course.contentStatus !== 'PREVIEW_ONLY') {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'duration') {
      return a.estimatedHours - b.estimatedHours;
    }
    if (sort === 'title') {
      return a.title.localeCompare(b.title);
    }
    // relevance: complete & featured courses first
    const scoreA =
      (a.contentStatus === 'COMPLETE' ? 4 : 0) +
      (a.featured ? 2 : 0) +
      (a.recommended ? 1 : 0);
    const scoreB =
      (b.contentStatus === 'COMPLETE' ? 4 : 0) +
      (b.featured ? 2 : 0) +
      (b.recommended ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.title.localeCompare(b.title);
  });

  return sorted.map((c) => toCourseCatalogItem(c, context));
}

export function getCourseDetailBySlug(
  slug: string,
  context?: EntitlementContext
): {
  course: CourseCatalogItem;
  modules: CourseModule[];
  lessons: CourseLessonSummary[];
  entitlement: EntitlementDecision;
} | null {
  const course = COURSES.find((c) => c.slug === slug);
  if (!course) return null;

  const catalogItem = toCourseCatalogItem(course, context);
  const modules = getModulesForCourse(course.id);
  const lessons = getRawLessonsForCourse(course.id).map((l) =>
    toLessonSummary(course, l, context)
  );
  const entitlement = evaluateCourseAccess(course, context);

  return {
    course: catalogItem,
    modules,
    lessons,
    entitlement,
  };
}

export function getAuthorizedLesson(
  courseSlug: string,
  lessonSlug: string,
  context?: EntitlementContext
): {
  course: CourseCatalogItem;
  module: CourseModule | null;
  lesson: CourseLesson | null;
  lessonSummary: CourseLessonSummary;
  prevLesson: CourseLessonSummary | null;
  nextLesson: CourseLessonSummary | null;
  modules: CourseModule[];
  lessons: CourseLessonSummary[];
  entitlement: EntitlementDecision;
} | null {
  const course = COURSES.find((c) => c.slug === courseSlug);
  if (!course) return null;

  const rawLessons = getRawLessonsForCourse(course.id);
  const idx = rawLessons.findIndex((l) => l.slug === lessonSlug);
  if (idx === -1) return null;

  const rawLesson = rawLessons[idx];
  const entitlement = evaluateLessonAccess(course, rawLesson, context);
  const modules = getModulesForCourse(course.id);
  const summaries = rawLessons.map((l) => toLessonSummary(course, l, context));
  const lessonSummary = summaries[idx];
  const currentModule =
    modules.find((m) => m.id === rawLesson.moduleId) ?? null;

  return {
    course: toCourseCatalogItem(course, context),
    module: currentModule,
    // Strictly redact full lesson content when unauthorized
    lesson: entitlement.allowed ? rawLesson : null,
    lessonSummary,
    prevLesson: idx > 0 ? summaries[idx - 1] : null,
    nextLesson: idx < summaries.length - 1 ? summaries[idx + 1] : null,
    modules,
    lessons: summaries,
    entitlement,
  };
}

export function getCoursesForLearningPath(
  learningPathId: string,
  context?: EntitlementContext
): CourseCatalogItem[] {
  const mappings = LEARNING_PATH_COURSES.filter(
    (m) => m.learningPathId === learningPathId
  ).sort((a, b) => a.order - b.order);

  const items: CourseCatalogItem[] = [];
  for (const mapping of mappings) {
    const course = getCourseById(mapping.courseId);
    if (course) {
      items.push(toCourseCatalogItem(course, context));
    }
  }
  return items;
}

export function toLearningPathCatalogItem(
  path: LearningPath,
  context?: EntitlementContext
): LearningPathCatalogItem {
  const courses = getCoursesForLearningPath(path.id, context);
  const entitlement = evaluateLearningPathAccess(path, courses, context);

  return {
    ...path,
    courseCount: courses.length,
    totalLessonCount: courses.reduce((sum, c) => sum + c.lessonCount, 0),
    completeCourseCount: courses.filter((c) => c.contentStatus === 'COMPLETE').length,
    courseTitlesPreview: courses.slice(0, 4).map((c) => c.title),
    effectiveAccess: entitlement.accessLevel,
  };
}

export function getLearningPaths(
  query: ProPathsQuery = {},
  context?: EntitlementContext
): LearningPathCatalogItem[] {
  const q = query.q?.trim().toLowerCase() ?? '';
  const lang = query.language?.trim().toLowerCase() ?? '';
  const diff = query.difficulty?.trim().toLowerCase() ?? '';
  const cat = query.category?.trim().toLowerCase() ?? '';
  const sort = query.sort ?? 'recommended';

  const filtered = LEARNING_PATHS.filter((lp) => {
    const pathCourses = getCoursesForLearningPath(lp.id, context);

    if (q) {
      const haystack = [
        lp.title,
        lp.description,
        lp.category,
        ...lp.skills,
        ...lp.technologies,
        ...pathCourses.map((c) => c.title),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    if (
      lang &&
      lang !== 'all' &&
      !lp.technologies.some((t) => t.toLowerCase() === lang)
    ) {
      return false;
    }

    if (diff && diff !== 'all' && lp.difficulty.toLowerCase() !== diff) {
      return false;
    }

    if (cat && cat !== 'all' && lp.category.toLowerCase() !== cat) {
      return false;
    }

    if (!matchesPathDurationBucket(lp.estimatedHours, query.duration)) {
      return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'duration') {
      return a.estimatedHours - b.estimatedHours;
    }
    if (sort === 'beginner') {
      return a.estimatedHours - b.estimatedHours;
    }
    // recommended: featured + paths with complete courses first
    const aComplete = getCoursesForLearningPath(a.id, context).filter(
      (c) => c.contentStatus === 'COMPLETE'
    ).length;
    const bComplete = getCoursesForLearningPath(b.id, context).filter(
      (c) => c.contentStatus === 'COMPLETE'
    ).length;
    const scoreA = (a.featured ? 10 : 0) + aComplete;
    const scoreB = (b.featured ? 10 : 0) + bComplete;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.title.localeCompare(b.title);
  });

  return sorted.map((p) => toLearningPathCatalogItem(p, context));
}

export function getLearningPathBySlug(
  slug: string,
  context?: EntitlementContext
): {
  path: LearningPathCatalogItem;
  courses: CourseCatalogItem[];
  entitlement: EntitlementDecision;
} | null {
  const lp = LEARNING_PATHS.find((p) => p.slug === slug);
  if (!lp) return null;

  const courses = getCoursesForLearningPath(lp.id, context);
  const entitlement = evaluateLearningPathAccess(lp, courses, context);

  return {
    path: toLearningPathCatalogItem(lp, context),
    courses,
    entitlement,
  };
}

export function getCourseFilterOptions(): {
  languages: string[];
  categories: string[];
  difficulties: string[];
} {
  const languages = Array.from(new Set(COURSES.map((c) => c.language))).sort();
  const categories = Array.from(new Set(COURSES.map((c) => c.category))).sort();
  const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
  return { languages, categories, difficulties };
}

export function getPathFilterOptions(): {
  technologies: string[];
  categories: string[];
  difficulties: string[];
} {
  const technologies = Array.from(
    new Set(LEARNING_PATHS.flatMap((p) => p.technologies))
  ).sort();
  const categories = Array.from(
    new Set(LEARNING_PATHS.map((p) => p.category))
  ).sort();
  const difficulties = Array.from(
    new Set(LEARNING_PATHS.map((p) => p.difficulty))
  );
  return { technologies, categories, difficulties };
}
