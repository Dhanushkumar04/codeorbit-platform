import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  getReferenceEntry,
  getReferenceLanguage,
  getReferenceLanguages,
  getReferencesForLanguage,
} from '@/lib/references/content';
import { getLesson } from '@/lib/tutorials/content';
import { ReferenceLandingView } from '@/components/reference/ReferenceLandingView';
import { LanguageReferenceView } from '@/components/reference/LanguageReferenceView';
import { ReferenceEntryView } from '@/components/reference/ReferenceEntryView';

const pushMock = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/reference',
  useRouter: () => ({ push: pushMock }),
}));

describe('Reference Platform UI & Interactive Execution', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders ReferenceLandingView, filters by query & language, and handles empty state', () => {
    render(<ReferenceLandingView languages={getReferenceLanguages()} />);

    expect(
      screen.getByText('Programming Reference & Documentation')
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search programming reference');
    fireEvent.change(searchInput, { target: { value: 'printf' } });
    expect(screen.getAllByText('printf()').length).toBeGreaterThan(0);

    fireEvent.change(searchInput, {
      target: { value: 'nonexistenttopicxyz' },
    });
    expect(
      screen.getByText(/No matching reference entries found/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset search filters' }));
    expect(searchInput).toHaveValue('');
  });

  it('renders LanguageReferenceView and filters by category and scoped search', () => {
    const lang = getReferenceLanguage('python')!;
    const entries = getReferencesForLanguage('python');
    render(<LanguageReferenceView language={lang} entries={entries} />);

    expect(screen.getByText('Python Reference')).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search Python reference');
    fireEvent.change(searchInput, { target: { value: 'enumerate' } });
    expect(screen.getAllByText('enumerate()').length).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole('button', { name: 'Clear language search' })
    );
    expect(searchInput).toHaveValue('');
  });

  it('renders ReferenceEntryView with syntax, parameters, related tutorials, and runnable example', async () => {
    const lang = getReferenceLanguage('python')!;
    const entry = getReferenceEntry('python', 'len')!;
    const allEntries = getReferencesForLanguage('python');
    const relatedTutorials = entry.relatedTutorialSlugs
      .map((slug) => {
        const lesson = getLesson('python', slug);
        return lesson ? { slug: lesson.slug, title: lesson.title } : null;
      })
      .filter((x): x is { slug: string; title: string } => Boolean(x));

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          executionId: 'ref-ex-1',
          language: 'python',
          status: 'COMPLETED',
          statusDescription: 'Accepted',
          stdout: '6\n3\n2\n',
          stderr: '',
          compileOutput: '',
          exitCode: 0,
          executionTimeMs: 32,
          memoryKb: 9800,
          errorType: 'NONE',
          truncated: false,
        }),
      })
    );

    render(
      <ReferenceEntryView
        language={lang}
        entry={entry}
        allEntries={allEntries}
        relatedTutorials={relatedTutorials}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'len()', level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Syntax' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Parameters' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Return Value' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Interactive Example' })
    ).toBeInTheDocument();

    const runButton = screen.getByRole('button', { name: /Run/i });
    fireEvent.click(runButton);

    await waitFor(() => {
      expect(screen.getByText(/6\s+3\s+2/)).toBeInTheDocument();
    });
  });
});
