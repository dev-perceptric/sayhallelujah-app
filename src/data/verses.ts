/* eslint-disable ts-patterns/no-magic-numbers -- scripture references are data: book, chapter and verse numbers */
import { dayOfYear, type DayKey } from '@/lib/dates';
import type { PassageRef } from './books';

export const TOPICS = [
  'Anxiety', 'Family', 'Health', 'Money', 'Grief', 'Work', 'Relationships', 'Thankfulness', 'Purpose', 'Sleep',
] as const;
export type Topic = (typeof TOPICS)[number];

type DailyVerse = PassageRef & { topics: Topic[] };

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
];

/** Picks today's verse, preferring the topics the person chose. Stable for the whole day. */
export const verseForDay = (day: DayKey, topics: readonly string[]): DailyVerse => {
  const matching = DAILY_VERSES.filter((verse) => verse.topics.some((topic) => topics.includes(topic)));
  const pool = matching.length > 0 ? matching : DAILY_VERSES;
  return pool[dayOfYear(day) % pool.length] ?? DAILY_VERSES[0]!;
};
