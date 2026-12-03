import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getReferenceLanguage,
  getReferenceLanguages,
  getReferencesForLanguage,
} from '@/lib/references/content';
import { LanguageReferenceView } from '@/components/reference/LanguageReferenceView';

interface LanguageReferencePageProps {
  params: Promise<{ language: string }>;
}

export async function generateStaticParams() {
  return getReferenceLanguages().map((lang) => ({ language: lang.id }));
}

export async function generateMetadata({
  params,
}: LanguageReferencePageProps): Promise<Metadata> {
  const { language } = await params;
  const lang = getReferenceLanguage(language);
  if (!lang) {
    return { title: 'Reference Not Found | CodeOrbit' };
  }
  return {
    title: `${lang.name} Reference | CodeOrbit`,
    description: lang.description,
  };
}

export default async function LanguageReferencePage({
  params,
}: LanguageReferencePageProps) {
  const { language } = await params;
  const lang = getReferenceLanguage(language);
  if (!lang) {
    notFound();
  }

  const entries = getReferencesForLanguage(lang.id);
  return <LanguageReferenceView language={lang} entries={entries} />;
}
