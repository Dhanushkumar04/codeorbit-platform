import type { Metadata } from 'next';
import {
  getCourses,
  getCoursesForLearningPath,
  getLearningPaths,
} from '@/lib/pro/content';
import { ProDashboardClient } from '@/components/pro/ProDashboardClient';

export const metadata: Metadata = {
  title: 'CodeOrbit PRO — Learning Dashboard',
  description:
    'Track your structured learning paths, premium courses, interactive code examples, and local progress in CodeOrbit PRO.',
};

export default function ProDashboardPage() {
  const paths = getLearningPaths();
  const courses = getCourses();
  const pathCourseMap = Object.fromEntries(
    paths.map((p) => [p.id, getCoursesForLearningPath(p.id)])
  );

  return (
    <ProDashboardClient
      paths={paths}
      courses={courses}
      pathCourseMap={pathCourseMap}
    />
  );
}
