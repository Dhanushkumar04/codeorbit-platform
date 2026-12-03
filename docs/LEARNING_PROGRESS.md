# Learning Progress System

- **Store:** `useLearningProgressStore` (`apps/web/src/features/learn/store/useLearningProgressStore.ts`) using Zustand + `localStorage` (`codeorbit-learning-progress`).
- **Tracked State:**
  - `completedLessonIds`: Array of lesson IDs marked complete by the learner.
  - `recentLessons`: Up to 8 most recently viewed lessons with timestamps for **Resume Learning**.
  - `activeTrack`: Last viewed language track.
- **Limitation:** Because user authentication is not yet implemented, progress is stored locally in the current browser and does not sync across devices or browsers. The data model (`lesson_id`, `language`, `slug`, `viewedAt`) is structured for future database migration.
