import type { Metadata } from 'next';
import { AiTutorClient } from '@/components/ai-tutor/AiTutorClient';

export const metadata: Metadata = {
  title: 'AI Tutor Conversation — CodeOrbit',
};

export default async function AiTutorChatPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  return <AiTutorClient initialConversationId={conversationId} />;
}
