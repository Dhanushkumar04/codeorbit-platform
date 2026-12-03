import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  getAdjacentLessons,
  getLesson,
  getLessonsForLanguage,
  getTutorialTrack,
  getTutorialTracks,
} from '@/lib/tutorials/content';
import { LearnDashboard } from '@/components/learn/LearnDashboard';
import { LessonReader } from '@/components/learn/LessonReader';
import { useLearningProgressStore } from '@/features/learn/store/useLearningProgressStore';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/learn',
  useRouter: () => ({ push: pushMock }),
}));

describe('Tutorial Platform UI, Interactive Examples & Progress', () => {
  beforeEach(() => {
    useLearningProgressStore.getState().resetProgress();
    vi.restoreAllMocks();
  });

  it('renders LearnDashboard, filters search, clears search, and shows empty progress state', () => {
    render(<LearnDashboard tracks={getTutorialTracks()} />);

    expect(
      screen.getByText(/No lessons viewed yet/i)
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search tutorials');
    fireEvent.change(searchInput, { target: { value: 'Dictionaries' } });
    expect(screen.getByText('Python Dictionaries')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Clear search' })[0]);
    expect(searchInput).toHaveValue('');
  });

  it('renders Python lesson with Run & Visualize Execution and tracks completion', async () => {
    const track = getTutorialTrack('python')!;
    const lessons = getLessonsForLanguage('python');
    const lesson = getLesson('python', 'introduction')!;
    const { prev, next } = getAdjacentLessons('python', 'introduction');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          executionId: 'ex-1',
          language: 'python',
          status: 'COMPLETED',
          statusDescription: 'Accepted',
          stdout: 'Hello, Python!\nWelcome to CodeOrbit.\n',
          stderr: '',
          compileOutput: '',
          exitCode: 0,
          executionTimeMs: 45,
          memoryKb: 10240,
          errorType: 'NONE',
          truncated: false,
        }),
      })
    );

    render(
      <LessonReader
        track={track}
        lessons={lessons}
        lesson={lesson}
        prevLesson={prev}
        nextLesson={next}
        relatedLessons={[]}
      />
    );

    // Visualize Execution is shown for Python
    expect(
      screen.getAllByRole('button', { name: /visualize execution/i }).length
    ).toBeGreaterThan(0);

    // Run interactive example
    const runButtons = screen.getAllByRole('button', { name: /^run$/i });
    fireEvent.click(runButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/Output \(Accepted\)/i)).toBeInTheDocument();
    });

    // Mark as Completed
    fireEvent.click(screen.getByRole('button', { name: /mark as completed/i }));
    expect(
      useLearningProgressStore.getState().completedLessonIds
    ).toContain('py-01');
    expect(
      useLearningProgressStore.getState().recentLessons[0]?.id
    ).toBe('py-01');
  });

  it('hides Visualize Execution for C lessons', () => {
    const track = getTutorialTrack('c')!;
    const lessons = getLessonsForLanguage('c');
    const lesson = getLesson('c', 'introduction')!;
    const { prev, next } = getAdjacentLessons('c', 'introduction');

    render(
      <LessonReader
        track={track}
        lessons={lessons}
        lesson={lesson}
        prevLesson={prev}
        nextLesson={next}
        relatedLessons={[]}
      />
    );

    expect(
      screen.queryByRole('button', { name: /visualize execution/i })
    ).not.toBeInTheDocument();
  });
});
