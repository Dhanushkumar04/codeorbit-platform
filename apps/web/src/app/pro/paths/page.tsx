import type { Metadata } from 'next';
import {
  getCoursesForLearningPath,
  getLearningPaths,
  getPathFilterOptions,
} from '@/lib/pro/content';
import { PathsCatalogClient } from '@/components/pro/PathsCatalogClient';

export const metadata: Metadata = {
  title: 'Learning Paths — CodeOrbit PRO',
  description:
    'Explore structured career and skill learning paths in Python, Full Stack Web Development, Data Analysis, C++, Java, and JavaScript.',
};

export default function ProPathsPage() {
  const paths = getLearningPaths();
  const pathCourseMap = Object.fromEntries(
    paths.map((p) => [p.id, getCoursesForLearningPath(p.id)])
  );
  const filterOptions = getPathFilterOptions();

  return (
    <PathsCatalogClient
      paths={paths}
      pathCourseMap={pathCourseMap}
      filterOptions={filterOptions}
    />
  );
}
