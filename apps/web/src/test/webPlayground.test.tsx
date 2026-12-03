import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { WEB_PLAYGROUND_TEMPLATES } from '@codeorbit/shared';
import {
  PreviewConsoleMessageSchema,
  buildPreviewDocument,
} from '@/lib/playground/buildPreviewDocument';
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

describe('Web Playground Document Builder & Security', () => {
  it('provides all 8 working starter templates', () => {
    expect(WEB_PLAYGROUND_TEMPLATES).toHaveLength(8);
    for (const tpl of WEB_PLAYGROUND_TEMPLATES) {
      expect(tpl.html.length).toBeGreaterThan(0);
      expect(tpl.css.length).toBeGreaterThan(0);
      expect(tpl.js.length).toBeGreaterThan(0);
    }
  });

  it('escapes closing script and style tags in generated preview document', () => {
    const doc = buildPreviewDocument({
      html: '<h1>Hi</h1>',
      css: 'body { color: red; }</style><script>alert(1)</script>',
      js: 'console.log("</script>");',
      channelId: 'ch-123',
    });

    expect(doc).toContain('<\\/style>');
    expect(doc).toContain('<\\/script>');
    expect(doc).toContain('"ch-123"');
  });

  it('validates postMessage payloads strictly with Zod', () => {
    expect(
      PreviewConsoleMessageSchema.safeParse({
        source: 'codeorbit-web-preview',
        channelId: 'ch-1',
        level: 'log',
        args: ['hello'],
        timestamp: 12345,
      }).success
    ).toBe(true);

    expect(
      PreviewConsoleMessageSchema.safeParse({
        source: 'untrusted-origin',
        channelId: 'ch-1',
        level: 'log',
        args: ['hack'],
        timestamp: 12345,
      }).success
    ).toBe(false);
  });
});

describe('WebPlaygroundWorkspace UI', () => {
  it('renders sandboxed iframe without allow-same-origin or allow-top-navigation', () => {
    render(<WebPlaygroundWorkspace />);
    const iframe = screen.getByTitle('CodeOrbit Live Preview');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
  });

  it('switches HTML, CSS, JS tabs without losing edits and loads templates', () => {
    render(<WebPlaygroundWorkspace />);
    const editor = screen.getByTestId('monaco-web-mock');

    fireEvent.change(editor, { target: { value: '<p>Custom HTML</p>' } });
    fireEvent.click(screen.getByRole('tab', { name: 'CSS' }));
    fireEvent.change(editor, { target: { value: 'p { color: blue; }' } });
    fireEvent.click(screen.getByRole('tab', { name: 'HTML' }));
    expect(useWebPlaygroundStore.getState().html).toBe('<p>Custom HTML</p>');
    expect(useWebPlaygroundStore.getState().css).toBe('p { color: blue; }');

    fireEvent.change(screen.getByLabelText('Load web template'), {
      target: { value: 'calculator' },
    });
    expect(useWebPlaygroundStore.getState().html).toContain('calc-display');
  });

  it('updates iframe viewport width for Desktop, Tablet, and Mobile and resets', () => {
    render(<WebPlaygroundWorkspace />);
    const iframe = screen.getByTitle('CodeOrbit Live Preview');

    fireEvent.click(screen.getByRole('button', { name: 'Tablet preview' }));
    expect(iframe).toHaveStyle({ width: '768px' });

    fireEvent.click(screen.getByRole('button', { name: 'Mobile preview' }));
    expect(iframe).toHaveStyle({ width: '375px' });

    fireEvent.click(screen.getByRole('button', { name: 'Desktop preview' }));
    expect(iframe).toHaveStyle({ width: '100%' });

    fireEvent.click(screen.getByRole('button', { name: /reset playground/i }));
    expect(useWebPlaygroundStore.getState().html).toContain('Hello, CodeOrbit!');
  });
});
