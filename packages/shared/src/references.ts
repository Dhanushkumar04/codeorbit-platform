import { z } from 'zod';
import { LanguageId } from './languages';

export const ReferenceLanguageIdSchema = z.enum([
  'python',
  'c',
  'cpp',
  'java',
  'javascript',
]);
export type ReferenceLanguageId = z.infer<typeof ReferenceLanguageIdSchema>;

export const ReferenceParameterSchema = z.object({
  name: z.string(),
  type: z.string(),
  required: z.boolean(),
  description: z.string(),
});
export type ReferenceParameter = z.infer<typeof ReferenceParameterSchema>;

export const ReferenceExampleSchema = z.object({
  title: z.string(),
  code: z.string(),
  expectedOutput: z.string(),
  executable: z.boolean(),
  stdin: z.string().optional(),
});
export type ReferenceExample = z.infer<typeof ReferenceExampleSchema>;

export const ReferenceEntrySchema = z.object({
  id: z.string(),
  language: ReferenceLanguageIdSchema,
  category: z.string(),
  name: z.string(),
  slug: z.string(),
  shortDescription: z.string(),
  syntax: z.string(),
  parameters: z.array(ReferenceParameterSchema),
  returnValue: z.string(),
  returnType: z.string(),
  notes: z.array(z.string()),
  compatibility: z.string(),
  commonMistake: z.string().optional(),
  example: ReferenceExampleSchema,
  relatedSlugs: z.array(z.string()),
  relatedTutorialSlugs: z.array(z.string()),
  officialDocUrl: z.string().url(),
  keywords: z.array(z.string()),
});
export type ReferenceEntry = z.infer<typeof ReferenceEntrySchema>;

export interface ReferenceLanguageOverview {
  id: ReferenceLanguageId;
  name: string;
  compilerLanguageId: LanguageId;
  visualizerSupported: boolean;
  description: string;
  categories: string[];
  popularSlugs: string[];
  officialDocsLabel: string;
  officialDocsUrl: string;
}

export interface ReferenceSearchResult {
  entry: ReferenceEntry;
  languageName: string;
  matchedField: 'name' | 'keyword' | 'category' | 'description';
}
