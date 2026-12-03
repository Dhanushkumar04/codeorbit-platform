import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SqlWorkspace } from '@/components/sql/SqlWorkspace';
import { useSqlStore } from '@/features/sql/store/useSqlStore';

vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (v: string) => void }) => (
    <textarea
      data-testid="monaco-sql-mock"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('SqlWorkspace UI', () => {
  it('renders SQL header, Database Explorer, SQL Editor, and Results pane', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          databaseName: 'codeorbit_sample.db',
          dialect: 'SQLite 3',
          tables: [],
        }),
      })
    );

    render(<SqlWorkspace />);
    expect(screen.getByText('CodeOrbit')).toBeInTheDocument();
    expect(screen.getByText('Database Explorer')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /run query/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset database/i })).toBeInTheDocument();
    expect(screen.getByTestId('monaco-sql-mock')).toHaveValue(
      'SELECT * FROM employees;\n'
    );
  });

  it('loads a SQL example into the editor and clears editor', () => {
    render(<SqlWorkspace />);
    const select = screen.getByLabelText('Load SQL example');
    fireEvent.change(select, { target: { value: 'sort-products' } });
    expect(useSqlStore.getState().sql).toContain('FROM products');

    fireEvent.click(screen.getByRole('button', { name: /clear sql editor/i }));
    expect(useSqlStore.getState().sql).toBe('');
  });
});
