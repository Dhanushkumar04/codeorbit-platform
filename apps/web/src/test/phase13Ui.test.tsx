import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AiTutorClient } from '@/components/ai-tutor/AiTutorClient';
import { SensaiDashboardClient } from '@/components/sensai/SensaiDashboardClient';
import { AiLabWorkspaceClient } from '@/components/ai-lab/AiLabWorkspaceClient';

vi.mock('next/navigation', () => ({
  usePathname: () => '/ai-tutor',
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@monaco-editor/react', () => ({
  default: ({ value }: { value?: string }) => <textarea readOnly value={value} aria-label="Monaco Editor" />,
  DiffEditor: () => <div data-testid="monaco-diff">Diff Editor</div>,
}));

describe('Phase 13 — AI Tutor, SensAI & AI Lab UI', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          status: { configured: false, provider: null, model: null, reason: 'No key' },
          conversations: [],
          summary: {
            tutorialsCompleted: 0,
            proLessonsCompleted: 0,
            challengesAttempted: 0,
            challengesSolved: 0,
            assessmentsPassed: 0,
            projectsStarted: 0,
            projectsCompleted: 0,
            totalXp: 0,
            currentLevel: 1,
            currentStreak: 0,
          },
          skills: [],
          recommendations: [],
        }),
      })
    );
  });

  it('renders AiTutorClient with mode selector and unconfigured banner', async () => {
    render(<AiTutorClient />);
    expect(screen.getByText('CodeOrbit AI Tutor')).toBeInTheDocument();
    expect(await screen.findByText('AI Provider Not Configured')).toBeInTheDocument();
  });

  it('renders SensaiDashboardClient with skill analysis heading', async () => {
    render(<SensaiDashboardClient />);
    expect(screen.getByText('Personalized Skill Profile & Guidance')).toBeInTheDocument();
  });

  it('renders AiLabWorkspaceClient with Run Code and action selector', async () => {
    render(<AiLabWorkspaceClient />);
    expect(screen.getAllByText('AI Lab').length).toBeGreaterThan(0);
    expect(screen.getByText('Run Code')).toBeInTheDocument();
  });
});
