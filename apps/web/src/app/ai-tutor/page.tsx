import type { Metadata } from 'next';
import { AiContextSourceType } from '@codeorbit/shared';
import { AiTutorClient } from '@/components/ai-tutor/AiTutorClient';

export const metadata: Metadata = {
  title: 'AI Tutor — CodeOrbit',
  description:
    'Interactive AI programming tutor for concepts, debugging, code review, SQL, and progressive hints.',
};

export default async function AiTutorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const title = typeof params.contextTitle === 'string' ? params.contextTitle : undefined;
  const sourceType = (typeof params.contextType === 'string'
    ? params.contextType
    : 'general') as AiContextSourceType;
  const language = typeof params.contextLanguage === 'string' ? params.contextLanguage : undefined;

  return (
    <AiTutorClient
      initialContext={
        title
          ? {
              sourceType,
              title,
              language,
            }
          : null
      }
    />
  );
}
