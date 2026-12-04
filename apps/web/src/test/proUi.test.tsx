import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  getAuthorizedLesson,
  getCourseFilterOptions,
  getCourses,
  getCoursesForLearningPath,
  getLearningPaths,
  getPathFilterOptions,
} from '@/lib/pro/content';
import { useProProgressStore } from '@/features/pro/store/useProProgressStore';
import { PathsCatalogClient } from '@/components/pro/PathsCatalogClient';
import { CoursesCatalogClient } from '@/components/pro/CoursesCatalogClient';
import { CourseLearnClient } from '@/components/pro/CourseLearnClient';
import { ProDashboardClient } from '@/components/pro/ProDashboardClient';

vi.mock('next/navigation', () => ({
  usePathname: () => '/pro',
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Phase 10 — PRO Learning Platform UI', () => {
  beforeEach(() => {
    useProProgressStore.getState().resetLocalProgress();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ progressList: [] }),
      })
    );
  });

  it('renders Learning Paths catalog and supports search and difficulty filtering', () => {
    const paths = getLearningPaths();
    const pathCourseMap = Object.fromEntries(
      paths.map((p) => [p.id, getCoursesForLearningPath(p.id)])
    );

    render(
      <PathsCatalogClient
        paths={paths}
        pathCourseMap={pathCourseMap}
        filterOptions={getPathFilterOptions()}
      />
    );

    expect(screen.getByText('Python Developer')).toBeInTheDocument();
    expect(screen.getByText('Full Stack Web Developer')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search learning paths');
    fireEvent.change(searchInput, { target: { value: 'Python' } });
    expect(screen.getByText('Python Developer')).toBeInTheDocument();
    expect(screen.queryByText('C++ Programmer')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'nonexistent-xyz' } });
    expect(
      screen.getByText(/No learning paths match your current search/i)
    ).toBeInTheDocument();
  });

  it('renders Premium Courses catalog and filters by language', () => {
    render(
      <CoursesCatalogClient
        courses={getCourses()}
        filterOptions={getCourseFilterOptions()}
      />
    );

    expect(screen.getByText('Python Fundamentals')).toBeInTheDocument();
    expect(screen.getByText('JavaScript Fundamentals')).toBeInTheDocument();

    const langSelect = screen.getByLabelText(
      'Filter by programming language'
    );
    fireEvent.change(langSelect, { target: { value: 'SQL' } });
    expect(screen.getByText('SQL for Data Analysis')).toBeInTheDocument();
    expect(screen.queryByText('Python Fundamentals')).not.toBeInTheDocument();
  });

  it('renders authorized lesson with completion toggle and locked lesson view without content', () => {
    const authorized = getAuthorizedLesson(
      'python-fundamentals',
      'python-introduction-and-syntax'
    )!;

    render(
      <CourseLearnClient
        course={authorized.course}
        modules={authorized.modules}
        lessons={authorized.lessons}
        currentModule={authorized.module}
        lessonSummary={authorized.lessonSummary}
        lesson={authorized.lesson}
        prevLesson={authorized.prevLesson}
        nextLesson={authorized.nextLesson}
        entitlement={authorized.entitlement}
      />
    );

    const completeBtn = screen.getByRole('button', {
      name: /Mark as Completed/i,
    });
    fireEvent.click(completeBtn);
    expect(
      screen.getByRole('button', { name: /Completed/i })
    ).toBeInTheDocument();

    // Locked lesson view
    const locked = getAuthorizedLesson(
      'javascript-fundamentals',
      'closures-and-lexical-scope'
    )!;

    render(
      <CourseLearnClient
        course={locked.course}
        modules={locked.modules}
        lessons={locked.lessons}
        currentModule={locked.module}
        lessonSummary={locked.lessonSummary}
        lesson={locked.lesson}
        prevLesson={locked.prevLesson}
        nextLesson={locked.nextLesson}
        entitlement={locked.entitlement}
      />
    );

    expect(screen.getByText(/Protected Premium Lesson/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Counter Factory Closure/i)
    ).not.toBeInTheDocument();
  });

  it('renders PRO Dashboard with paths, recommended courses, and ecosystem links', () => {
    const paths = getLearningPaths();
    const pathCourseMap = Object.fromEntries(
      paths.map((p) => [p.id, getCoursesForLearningPath(p.id)])
    );

    render(
      <ProDashboardClient
        paths={paths}
        courses={getCourses()}
        pathCourseMap={pathCourseMap}
      />
    );

    expect(screen.getByText('PRO Learning Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Recommended Courses')).toBeInTheDocument();
    expect(screen.getByText('Free Tutorials')).toBeInTheDocument();
  });
});
