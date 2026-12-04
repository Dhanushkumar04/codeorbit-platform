import type { Metadata } from 'next';
import { getCourseFilterOptions, getCourses } from '@/lib/pro/content';
import { CoursesCatalogClient } from '@/components/pro/CoursesCatalogClient';

export const metadata: Metadata = {
  title: 'Premium Courses — CodeOrbit PRO',
  description:
    'Browse CodeOrbit PRO courses across Python, JavaScript, SQL, Web Development, C++, and Java.',
};

export default function ProCoursesPage() {
  const courses = getCourses();
  const filterOptions = getCourseFilterOptions();

  return (
    <CoursesCatalogClient courses={courses} filterOptions={filterOptions} />
  );
}
