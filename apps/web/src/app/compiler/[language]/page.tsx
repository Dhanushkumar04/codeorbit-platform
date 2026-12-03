import { notFound } from 'next/navigation';
import { getLanguageConfig } from '@codeorbit/shared';
import { CompilerWorkspace } from '@/components/compiler/CompilerWorkspace';

interface CompilerLanguagePageProps {
  params: Promise<{ language: string }>;
}

export default async function CompilerLanguagePage({
  params,
}: CompilerLanguagePageProps) {
  const { language } = await params;
  const config = getLanguageConfig(language);

  if (!config) {
    notFound();
  }

  return <CompilerWorkspace initialLanguage={config.id} />;
}
