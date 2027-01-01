/* eslint-disable ts-patterns/no-magic-numbers -- scripture references are data: book, chapter and verse numbers */
import { dayOfYear, type DayKey } from '@/lib/dates';
import type { PassageRef } from './books';

export const TOPICS = [
  'Anxiety', 'Family', 'Health', 'Money', 'Grief', 'Work', 'Relationships', 'Thankfulness', 'Purpose', 'Sleep',
] as const;
export type Topic = (typeof TOPICS)[number];

type DailyVerse = PassageRef & { topics: Topic[] };

/** Short verses for Calm me now, one every two breaths. */
export const CALM_VERSES: readonly PassageRef[] = [
  { book: 19, chapter: 56, from: 3 },
  { book: 60, chapter: 5, from: 7 },
  { book: 19, chapter: 34, from: 4 },
  { book: 40, chapter: 11, from: 28 },
  { book: 19, chapter: 94, from: 19 },
  { book: 19, chapter: 4, from: 8 },
];

/** Verses for the daily card. Text comes from the Bible database in the reader's chosen version. */
export const DAILY_VERSES: DailyVerse[] = [
  { book: 19, chapter: 118, from: 24, topics: ['Thankfulness', 'Purpose'] },
  { book: 23, chapter: 41, from: 10, topics: ['Anxiety', 'Health'] },
  { book: 40, chapter: 11, from: 28, topics: ['Anxiety', 'Work', 'Sleep'] },
  { book: 19, chapter: 46, from: 1, topics: ['Anxiety', 'Grief'] },
  { book: 24, chapter: 29, from: 11, topics: ['Purpose', 'Money'] },
  { book: 45, chapter: 8, from: 28, topics: ['Purpose', 'Grief'] },
  { book: 20, chapter: 3, from: 5, to: 6, topics: ['Purpose', 'Work', 'Money'] },
  { book: 6, chapter: 1, from: 9, topics: ['Anxiety', 'Work'] },
  { book: 25, chapter: 3, from: 22, to: 23, topics: ['Grief', 'Thankfulness'] },
  { book: 43, chapter: 14, from: 27, topics: ['Anxiety', 'Sleep'] },
  { book: 60, chapter: 5, from: 7, topics: ['Anxiety', 'Money'] },
  { book: 19, chapter: 34, from: 18, topics: ['Grief', 'Relationships'] },
  { book: 23, chapter: 40, from: 31, topics: ['Health', 'Work'] },
  { book: 19, chapter: 100, from: 4, topics: ['Thankfulness'] },
  { book: 52, chapter: 5, from: 18, topics: ['Thankfulness'] },
  { book: 19, chapter: 121, from: 1, to: 2, topics: ['Anxiety', 'Health'] },
  { book: 40, chapter: 6, from: 34, topics: ['Anxiety', 'Money'] },
  { book: 19, chapter: 4, from: 8, topics: ['Sleep'] },
  { book: 19, chapter: 139, from: 14, topics: ['Purpose', 'Relationships'] },
  { book: 51, chapter: 3, from: 23, topics: ['Work'] },
  { book: 49, chapter: 4, from: 32, topics: ['Family', 'Relationships'] },
  { book: 45, chapter: 15, from: 13, topics: ['Anxiety', 'Purpose'] },
  { book: 19, chapter: 27, from: 1, topics: ['Anxiety'] },
  { book: 5, chapter: 31, from: 8, topics: ['Grief', 'Family'] },
  { book: 47, chapter: 12, from: 9, topics: ['Health', 'Grief'] },
  { book: 50, chapter: 4, from: 6, to: 7, topics: ['Anxiety', 'Money', 'Family'] },
  { book: 19, chapter: 107, from: 1, topics: ['Thankfulness'] },
  { book: 6, chapter: 24, from: 15, topics: ['Family'] },
  { book: 46, chapter: 13, from: 4, to: 7, topics: ['Relationships', 'Family'] },
  { book: 19, chapter: 30, from: 5, topics: ['Grief', 'Sleep'] },
  { book: 50, chapter: 4, from: 19, topics: ['Money'] },
  { book: 20, chapter: 3, from: 9, topics: ['Money', 'Thankfulness'] },
  { book: 40, chapter: 6, from: 21, topics: ['Money'] },
  { book: 42, chapter: 12, from: 15, topics: ['Money'] },
  { book: 54, chapter: 6, from: 6, topics: ['Money'] },
  { book: 40, chapter: 6, from: 33, topics: ['Money', 'Purpose'] },
  { book: 58, chapter: 13, from: 5, topics: ['Money'] },
  { book: 20, chapter: 19, from: 17, topics: ['Money', 'Relationships'] },
  { book: 47, chapter: 9, from: 7, topics: ['Money'] },
  { book: 19, chapter: 55, from: 22, topics: ['Money', 'Anxiety'] },
  { book: 20, chapter: 15, from: 16, topics: ['Money', 'Family'] },
  { book: 20, chapter: 16, from: 3, topics: ['Money', 'Work'] },
  { book: 45, chapter: 12, from: 18, topics: ['Relationships'] },
  { book: 20, chapter: 17, from: 17, topics: ['Relationships'] },
  { book: 49, chapter: 4, from: 2, topics: ['Relationships', 'Family'] },
  { book: 43, chapter: 15, from: 12, topics: ['Relationships'] },
  { book: 51, chapter: 3, from: 13, topics: ['Relationships', 'Family'] },
  { book: 20, chapter: 27, from: 17, topics: ['Relationships'] },
  { book: 62, chapter: 4, from: 7, topics: ['Relationships', 'Family'] },
  { book: 20, chapter: 15, from: 1, topics: ['Relationships', 'Work'] },
  { book: 48, chapter: 6, from: 2, topics: ['Relationships'] },
  { book: 60, chapter: 4, from: 8, topics: ['Relationships', 'Family'] },
  { book: 64, chapter: 1, from: 4, topics: ['Family'] },
  { book: 20, chapter: 22, from: 6, topics: ['Family'] },
  { book: 19, chapter: 103, from: 13, topics: ['Family'] },
  { book: 23, chapter: 66, from: 13, topics: ['Family', 'Grief'] },
  { book: 19, chapter: 127, from: 3, topics: ['Family', 'Thankfulness'] },
  { book: 5, chapter: 6, from: 6, to: 7, topics: ['Family'] },
  { book: 4, chapter: 6, from: 24, to: 26, topics: ['Family', 'Health'] },
  { book: 49, chapter: 2, from: 10, topics: ['Purpose'] },
  { book: 19, chapter: 119, from: 105, topics: ['Purpose'] },
  { book: 33, chapter: 6, from: 8, topics: ['Purpose'] },
  { book: 23, chapter: 30, from: 21, topics: ['Purpose'] },
  { book: 19, chapter: 32, from: 8, topics: ['Purpose'] },
  { book: 40, chapter: 5, from: 16, topics: ['Purpose', 'Work'] },
  { book: 50, chapter: 1, from: 6, topics: ['Purpose', 'Health'] },
  { book: 23, chapter: 43, from: 19, topics: ['Purpose'] },
  { book: 46, chapter: 15, from: 58, topics: ['Purpose', 'Work'] },
  { book: 19, chapter: 3, from: 5, topics: ['Sleep', 'Anxiety'] },
  { book: 19, chapter: 63, from: 6, to: 7, topics: ['Sleep'] },
  { book: 20, chapter: 3, from: 24, topics: ['Sleep', 'Anxiety'] },
  { book: 19, chapter: 121, from: 3, to: 4, topics: ['Sleep'] },
  { book: 19, chapter: 127, from: 2, topics: ['Sleep'] },
  { book: 19, chapter: 91, from: 1, to: 2, topics: ['Sleep', 'Anxiety'] },
  { book: 41, chapter: 6, from: 31, topics: ['Sleep', 'Work'] },
  { book: 19, chapter: 23, from: 2, to: 3, topics: ['Sleep', 'Health'] },
  { book: 49, chapter: 4, from: 26, topics: ['Sleep', 'Relationships'] },
  { book: 24, chapter: 17, from: 14, topics: ['Health'] },
  { book: 19, chapter: 103, from: 2, to: 3, topics: ['Health'] },
  { book: 19, chapter: 73, from: 26, topics: ['Health', 'Grief'] },
  { book: 19, chapter: 147, from: 3, topics: ['Health', 'Grief'] },
  { book: 48, chapter: 6, from: 9, topics: ['Work'] },
  { book: 19, chapter: 90, from: 17, topics: ['Work'] },
  { book: 40, chapter: 5, from: 4, topics: ['Grief'] },
  { book: 66, chapter: 21, from: 4, topics: ['Grief'] },
];

/** Picks today's verse, preferring the topics the person chose. Stable for the whole day. */
export const verseForDay = (day: DayKey, topics: readonly string[]): DailyVerse => {
  const matching = DAILY_VERSES.filter((verse) => verse.topics.some((topic) => topics.includes(topic)));
  const pool = matching.length > 0 ? matching : DAILY_VERSES;
  return pool[dayOfYear(day) % pool.length] ?? DAILY_VERSES[0]!;
};
