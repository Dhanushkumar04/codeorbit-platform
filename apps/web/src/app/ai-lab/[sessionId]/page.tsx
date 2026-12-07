import type { Metadata } from 'next';
import { AiLabWorkspaceClient } from '@/components/ai-lab/AiLabWorkspaceClient';

export const metadata: Metadata = {
  title: 'AI Lab Session — CodeOrbit',
};

export default async function AiLabSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  return <AiLabWorkspaceClient initialSessionId={sessionId} />;
}
