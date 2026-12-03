import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SUPPORTED_LANGUAGES } from '@codeorbit/shared';
import HomePage from '@/app/page';
import { metadata } from '@/app/layout';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('CodeOrbit Public Homepage', () => {
  it('renders hero headline, CTAs, all 5 tool cards, and all 10 languages', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', {
        name: /Learn to Code\. Write\. Run\. Understand\./i,
      })
    ).toBeInTheDocument();

    // Tool showcase links
    const links = screen.getAllByRole('link');
    const hrefs = links.map((l) => l.getAttribute('href'));
    expect(hrefs).toContain('/compiler/python');
    expect(hrefs).toContain('/sql');
    expect(hrefs).toContain('/playground/web');
    expect(hrefs).toContain('/visualizer');

    // All 10 supported compiler languages
    for (const lang of SUPPORTED_LANGUAGES) {
      expect(hrefs).toContain(`/compiler/${lang.id}`);
    }
  });

  it('toggles mobile navigation menu and color theme', () => {
    render(<HomePage />);

    const menuBtn = screen.getByRole('button', { name: /open navigation menu/i });
    expect(menuBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(menuBtn);
    expect(screen.getByRole('navigation', { name: 'Mobile Navigation' })).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /toggle color theme/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('exports SEO title, description, OpenGraph, and Twitter metadata', () => {
    expect(String(metadata.title)).toContain('CodeOrbit');
    expect(metadata.description).toBeTruthy();
    expect(metadata.openGraph).toBeDefined();
    expect(metadata.twitter).toBeDefined();
  });
});
