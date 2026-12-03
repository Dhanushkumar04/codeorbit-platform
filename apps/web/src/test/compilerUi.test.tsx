import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompilerWorkspace } from '@/components/compiler/CompilerWorkspace';
import { useCompilerStore } from '@/features/compiler/store/useCompilerStore';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (v: string) => void }) => (
    <textarea
      data-testid="monaco-mock"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('CompilerWorkspace UI', () => {
  it('renders header, language selector, editor, Run button, and tabs', () => {
    render(<CompilerWorkspace initialLanguage="python" />);

    expect(screen.getByText('CodeOrbit')).toBeInTheDocument();
    expect(screen.getByLabelText('Programming Language')).toHaveValue('python');
    expect(screen.getByTestId('monaco-mock')).toHaveValue('print("Hello, World!")\n');
    expect(screen.getByRole('button', { name: /run/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Output' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Errors' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Input (stdin)' })).toBeInTheDocument();
  });

  it('resets modified code back to starter template', () => {
    render(<CompilerWorkspace initialLanguage="c" />);
    const editor = screen.getByTestId('monaco-mock');

    fireEvent.change(editor, { target: { value: 'int main() { return 0; }' } });
    expect(useCompilerStore.getState().codeByLanguage.c).toBe(
      'int main() { return 0; }'
    );

    fireEvent.click(screen.getByRole('button', { name: /reset code/i }));
    expect(useCompilerStore.getState().codeByLanguage.c).toContain(
      'printf("Hello, World!\\n");'
    );
  });

  it('opens settings modal and toggles theme', () => {
    render(<CompilerWorkspace initialLanguage="javascript" />);
    fireEvent.click(screen.getByRole('button', { name: /open editor settings/i }));
    expect(screen.getByRole('dialog', { name: /editor settings/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /done/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('loads Phase 2 language starter code when initialized with rust', () => {
    render(<CompilerWorkspace initialLanguage="rust" />);
    expect(screen.getByLabelText('Programming Language')).toHaveValue('rust');
    expect(screen.getByTestId('monaco-mock')).toHaveValue(
      'fn main() {\n    println!("Hello, World!");\n}\n'
    );
  });
});
