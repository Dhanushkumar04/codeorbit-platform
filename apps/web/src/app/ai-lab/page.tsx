import type { Metadata } from 'next';
import { AiLabWorkspaceClient } from '@/components/ai-lab/AiLabWorkspaceClient';

export const metadata: Metadata = {
  title: 'AI Lab — CodeOrbit',
  description:
    'AI-powered coding workspace for code generation, explanation, debugging, refactoring, optimization, and test generation.',
};

export default function AiLabPage() {
  return <AiLabWorkspaceClient />;
}
