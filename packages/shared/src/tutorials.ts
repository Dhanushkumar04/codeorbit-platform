import { LanguageId } from './languages';

export type TutorialLanguageId = 'python' | 'c' | 'cpp' | 'java' | 'javascript';

export interface TutorialCodeExample {
  id: string;
  title: string;
  code: string;
  expectedOutput: string;
  executable: boolean;
  stdin?: string;
}

export interface TutorialSection {
  id: string;
  heading: string;
  paragraphs: string[];
  syntax?: string;
  note?: string;
  commonMistake?: string;
  example?: TutorialCodeExample;
}

export interface TutorialExercise {
  prompt: string;
  hint: string;
  starterCode: string;
  expectedOutput: string;
  executable: boolean;
}

export interface TutorialLesson {
  id: string;
  slug: string;
  language: TutorialLanguageId;
  chapterId: string;
  chapterTitle: string;
  orderIndex: number;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate';
  readingMinutes: number;
  learningObjectives: string[];
  prerequisites: string[];
  sections: TutorialSection[];
  exercise: TutorialExercise;
  keywords: string[];
  relatedSlugs: string[];
  published: boolean;
}

export interface TutorialChapter {
  id: string;
  title: string;
  description: string;
}

export interface TutorialTrack {
  id: TutorialLanguageId;
  name: string;
  tagline: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate';
  compilerLanguageId: LanguageId;
  visualizerSupported: boolean;
  isCompleteBeginnerTrack: boolean;
  chapters: TutorialChapter[];
}

export interface TutorialSearchResult {
  lesson: TutorialLesson;
  trackName: string;
  matchedField: 'title' | 'keyword' | 'chapter' | 'description';
}
