import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MULTI_FILE_TEMPLATES } from '@codeorbit/shared';
import { PreviewConsoleMessageSchema } from '@/lib/playground/buildPreviewDocument';
import { WebPlaygroundWorkspace } from '@/components/playground/WebPlaygroundWorkspace';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';

vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (v: string) => void }) => (
    <textarea
      data-testid="monaco-web-mock"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('Multi-File Playground UI & Store', () => {
  it('provides 5 multi-file starter projects and validates postMessage schema', () => {
    expect(MULTI_FILE_TEMPLATES).toHaveLength(5);
    expect(
      PreviewConsoleMessageSchema.safeParse({
        source: 'codeorbit-web-preview',
        channelId: 'ch-1',
        level: 'log',
        args: ['hello'],
        timestamp: 12345,
      }).success
    ).toBe(true);
  });

  it('renders File Explorer, sandboxed iframe, and supports file/folder CRUD + tabs', () => {
    render(<WebPlaygroundWorkspace />);
    const iframe = screen.getByTitle('CodeOrbit Live Preview');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    expect(screen.getByLabelText('Project File Explorer')).toBeInTheDocument();

    // Create a new file and verify tab opens
    fireEvent.click(screen.getByRole('button', { name: 'New file' }));
    const newFileInput = screen.getByLabelText('New file path');
    fireEvent.change(newFileInput, { target: { value: 'notes.txt' } });
    fireEvent.submit(newFileInput.closest('form')!);

    expect(useWebPlaygroundStore.getState().activeFile).toBe('notes.txt');
    expect(useWebPlaygroundStore.getState().openTabs).toContain('notes.txt');

    // Edit file -> dirty indicator
    fireEvent.change(screen.getByTestId('monaco-web-mock'), {
      target: { value: 'hello notes' },
    });
    expect(useWebPlaygroundStore.getState().dirtyFiles).toContain('notes.txt');

    // Rename file
    useWebPlaygroundStore.getState().renameFile('notes.txt', 'readme.txt');
    expect(useWebPlaygroundStore.getState().files['readme.txt']).toBe('hello notes');

    // Delete file
    useWebPlaygroundStore.getState().deleteFile('readme.txt');
    expect(useWebPlaygroundStore.getState().files['readme.txt']).toBeUndefined();
  });

  it('loads Weather UI template and switches Desktop/Tablet/Mobile viewports', () => {
    render(<WebPlaygroundWorkspace />);
    fireEvent.change(screen.getByLabelText('Load starter project'), {
      target: { value: 'weather' },
    });
    expect(useWebPlaygroundStore.getState().files['data/weather.json']).toContain(
      'Tokyo'
    );

    const iframe = screen.getByTitle('CodeOrbit Live Preview');
    fireEvent.click(screen.getByRole('button', { name: 'Tablet preview' }));
    expect(iframe).toHaveStyle({ width: '768px' });
    fireEvent.click(screen.getByRole('button', { name: 'Mobile preview' }));
    expect(iframe).toHaveStyle({ width: '375px' });
  });
});
