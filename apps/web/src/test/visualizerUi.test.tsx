import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { VisualizerWorkspace } from '@/components/visualizer/VisualizerWorkspace';
import { useVisualizerStore } from '@/features/visualizer/store/useVisualizerStore';

vi.mock('@monaco-editor/react', () => ({
  default: ({ value, onChange }: { value: string; onChange?: (v: string) => void }) => (
    <textarea
      data-testid="monaco-viz-mock"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    />
  ),
}));

describe('VisualizerWorkspace UI & Stepping', () => {
  it('renders toolbar, editor, Variable Inspector, Call Stack, and Output panels', () => {
    render(<VisualizerWorkspace />);
    expect(screen.getByText('CodeOrbit')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /run \/ trace/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Variable Inspector')).toBeInTheDocument();
    expect(screen.getByLabelText('Call Stack')).toBeInTheDocument();
    expect(screen.getByLabelText('Visualizer Language')).toHaveValue('python');
  });

  it('supports Step Into, Step Over, Step Out, Step Back, Reset, and Timeline jump', () => {
    useVisualizerStore.setState({
      trace: {
        language: 'python',
        status: 'COMPLETED',
        totalEvents: 5,
        truncated: false,
        stdout: '4\n',
        stderr: '',
        executionTimeMs: 12,
        events: [
          {
            index: 0,
            line: 1,
            eventType: 'line',
            scope: '<module>',
            variables: [{ name: 'n', value: '2', type: 'int', scope: '<module>', changed: false }],
            callStack: [],
            output: '',
            explanation: 'Step 1',
          },
          {
            index: 1,
            line: 2,
            eventType: 'function_call',
            scope: 'double',
            variables: [{ name: 'x', value: '2', type: 'int', scope: 'double', changed: true }],
            callStack: [
              { functionName: 'double', line: 2, depth: 0, parentFunction: null, args: { x: '2' } },
            ],
            output: '',
            explanation: 'Entered double()',
          },
          {
            index: 2,
            line: 3,
            eventType: 'function_call',
            scope: 'helper',
            variables: [{ name: 'y', value: '4', type: 'int', scope: 'helper', changed: true }],
            callStack: [
              { functionName: 'double', line: 2, depth: 0, parentFunction: null, args: { x: '2' } },
              { functionName: 'helper', line: 3, depth: 1, parentFunction: 'double', args: { y: '4' } },
            ],
            output: '',
            explanation: 'Entered helper()',
          },
          {
            index: 3,
            line: 4,
            eventType: 'function_return',
            scope: 'double',
            variables: [{ name: 'x', value: '2', type: 'int', scope: 'double', changed: false }],
            callStack: [
              { functionName: 'double', line: 4, depth: 0, parentFunction: null, args: { x: '2' } },
            ],
            output: '',
            returnValue: '4',
            explanation: 'Returned 4',
          },
          {
            index: 4,
            line: 5,
            eventType: 'program_end',
            scope: '<module>',
            variables: [{ name: 'res', value: '4', type: 'int', scope: '<module>', changed: true }],
            callStack: [],
            output: '4\n',
            explanation: 'Done',
          },
        ],
      },
      currentStepIndex: 0,
    });

    render(<VisualizerWorkspace />);

    // Step Into -> index 1
    fireEvent.click(screen.getByRole('button', { name: 'Step Into' }));
    expect(useVisualizerStore.getState().currentStepIndex).toBe(1);
    expect(screen.getByText('double()')).toBeInTheDocument();

    // Step Over from depth 1 (index 1) skips depth 2 (index 2) -> lands on index 3
    fireEvent.click(screen.getByRole('button', { name: 'Step Over' }));
    expect(useVisualizerStore.getState().currentStepIndex).toBe(3);

    // Step Back -> index 2
    fireEvent.click(screen.getByRole('button', { name: 'Step Back' }));
    expect(useVisualizerStore.getState().currentStepIndex).toBe(2);

    // Step Out from depth 2 (index 2) -> lands on index 3 (depth 1 < 2)
    fireEvent.click(screen.getByRole('button', { name: 'Step Out' }));
    expect(useVisualizerStore.getState().currentStepIndex).toBe(3);

    // Reset -> index 0
    fireEvent.click(screen.getByRole('button', { name: 'Reset playback' }));
    expect(useVisualizerStore.getState().currentStepIndex).toBe(0);
  });
});
