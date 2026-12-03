# Lesson Content Schema (`packages/shared/src/tutorials.ts`)

- **`TutorialTrack`:** `{ id, name, tagline, description, difficulty, compilerLanguageId, visualizerSupported, isCompleteBeginnerTrack, chapters }`
- **`TutorialLesson`:** `{ id, slug, language, chapterId, chapterTitle, orderIndex, title, description, difficulty, readingMinutes, learningObjectives, prerequisites, sections, exercise, keywords, relatedSlugs, published }`
- **`TutorialSection`:** `{ id, heading, paragraphs, syntax?, note?, commonMistake?, example? }`
- **`TutorialCodeExample`:** `{ id, title, code, expectedOutput, executable, stdin? }`
- **`TutorialExercise`:** `{ prompt, hint, starterCode, expectedOutput, executable }`
