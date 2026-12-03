import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllReferenceEntries,
  getReferenceEntry,
  getReferenceLanguage,
  getReferencesForLanguage,
} from '@/lib/references/content';
import { getLesson } from '@/lib/tutorials/content';
import {
  ReferenceEntryView,
  RelatedTutorialLink,
} from '@/components/reference/ReferenceEntryView';

interface ReferenceEntryPageProps {
  params: Promise<{ language: string; slug: string }>;
}

export async function generateStaticParams() {
  return getAllReferenceEntries().map((entry) => ({
    language: entry.language,
    slug: entry.slug,
  }));
}

export async function generateMetadata({
  params,
}: ReferenceEntryPageProps): Promise<Metadata> {
  const { language, slug } = await params;
  const lang = getReferenceLanguage(language);
  const entry = getReferenceEntry(language, slug);
  if (!lang || !entry) {
    return { title: 'Reference Entry Not Found | CodeOrbit' };
  }
  return {
    title: `${entry.name} — ${lang.name} Reference | CodeOrbit`,
    description: entry.shortDescription,
  };
}

export default async function ReferenceEntryPage({
  params,
}: ReferenceEntryPageProps) {
  const { language, slug } = await params;
  const lang = getReferenceLanguage(language);
  const entry = getReferenceEntry(language, slug);

  if (!lang || !entry) {
    notFound();
  }

  const allEntries = getReferencesForLanguage(lang.id);
  const relatedTutorials: RelatedTutorialLink[] = entry.relatedTutorialSlugs
    .map((tutSlug) => {
      const lesson = getLesson(lang.id, tutSlug);
      return lesson ? { slug: lesson.slug, title: lesson.title } : null;
    })
    .filter((item): item is RelatedTutorialLink => Boolean(item));

  return (
    <ReferenceEntryView
      language={lang}
      entry={entry}
      allEntries={allEntries}
      relatedTutorials={relatedTutorials}
    />
  );
}
