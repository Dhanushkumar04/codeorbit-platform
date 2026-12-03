import type { Metadata } from 'next';
import { getReferenceLanguages } from '@/lib/references/content';
import { ReferenceLandingView } from '@/components/reference/ReferenceLandingView';

export const metadata: Metadata = {
  title: 'Programming Reference & Documentation | CodeOrbit',
  description:
    'Searchable programming reference documentation with syntax, parameters, return values, and runnable examples for Python, JavaScript, C, C++, and Java.',
};

export default function ReferencePage() {
  const languages = getReferenceLanguages();
  return <ReferenceLandingView languages={languages} />;
}
