'use client';

import { SUPPORTED_LANGUAGES, LanguageId } from '@codeorbit/shared';
import { useRouter } from 'next/navigation';

interface LanguageSelectorProps {
  activeLanguage: LanguageId;
  onSelect?: (lang: LanguageId) => void;
}

export function LanguageSelector({ activeLanguage, onSelect }: LanguageSelectorProps) {
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextLang = e.target.value as LanguageId;
    onSelect?.(nextLang);
    router.push(`/compiler/${nextLang}`);
  };

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language-select" className="sr-only">
        Programming Language
      </label>
      <select
        id="language-select"
        aria-label="Programming Language"
        value={activeLanguage}
        onChange={handleChange}
        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-100 shadow-sm outline-none transition hover:border-indigo-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.id} value={lang.id}>
            {lang.displayName} ({lang.runtimeVersion})
          </option>
        ))}
      </select>
    </div>
  );
}
