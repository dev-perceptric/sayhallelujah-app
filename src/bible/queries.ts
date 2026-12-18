import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import type { PassageRef } from '@/data/books';
import type { BibleVersion } from '@/store/app';

export const BIBLE_DATABASE = 'bible-v1.db';
export const bibleAsset = require('@/assets/bible/bible-v1.db');

export type Verse = { verse: number; text: string };
type Loadable<T> = { data: T | null; error: boolean };

export const VERSION_NAMES: Record<BibleVersion, string> = {
  KJV: 'King James Version',
  WEB: 'World English Bible',
};

const useQuery = <T,>(run: () => Promise<T>, deps: readonly unknown[]): Loadable<T> => {
  const key = JSON.stringify(deps.slice(1));
  const [result, setResult] = useState<Loadable<T> & { key: string | null }>({ key: null, data: null, error: false });
  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const data = await run();
        if (live) setResult({ key, data, error: false });
      } catch {
        if (live) setResult({ key, data: null, error: true });
      }
    };
    load();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass the values the query depends on
  }, deps);
  return result.key === key ? result : { data: null, error: false };
};

export const useChapter = (version: BibleVersion, book: number, chapter: number): Loadable<Verse[]> => {
  const db = useSQLiteContext();
  return useQuery(
    () => db.getAllAsync<Verse>('SELECT verse, text FROM verses WHERE version = ? AND book = ? AND chapter = ? ORDER BY verse', version, book, chapter),
    [db, version, book, chapter],
  );
};

export const usePassage = (version: BibleVersion, ref: PassageRef | undefined): Loadable<Verse[]> => {
  const db = useSQLiteContext();
  return useQuery(
    async () =>
      ref
        ? db.getAllAsync<Verse>(
            'SELECT verse, text FROM verses WHERE version = ? AND book = ? AND chapter = ? AND verse BETWEEN ? AND ? ORDER BY verse',
            version,
            ref.book,
            ref.chapter,
            ref.from,
            ref.to ?? ref.from,
          )
        : [],
    [db, version, ref?.book, ref?.chapter, ref?.from, ref?.to],
  );
};

export const useChapterCount = (book: number): number | null => {
  const db = useSQLiteContext();
  const { data } = useQuery(async () => (await db.getFirstAsync<{ chapters: number }>('SELECT chapters FROM books WHERE id = ?', book))?.chapters ?? null, [db, book]);
  return data;
};

export const passageText = (verses: Verse[] | null): string => (verses ?? []).map((verse) => verse.text).join(' ');

export type SearchHit = { book: number; chapter: number; verse: number; text: string };

/** Most results shown at once. */
export const SEARCH_LIMIT = 100;

/**
 * LIKE's wildcards and its escape character, so typed text is matched as typed.
 * Matches the % in "50%" and the _ in "a_b"; leaves "peace" alone.
 * Try it: https://regex101.com/?regex=%5B%5C%5C%25_%5D&flags=g&testString=50%25%20a_b
 */
const LIKE_WILDCARDS = /[\\%_]/g;

const likePattern = (word: string): string => `%${word.replace(LIKE_WILDCARDS, '\\$&')}%`;

export type SearchResult = { hits: SearchHit[]; total: number };

/** Verses that contain every word. Verses with the words side by side, as typed, come first; then Bible order. */
export const useVerseSearch = (version: BibleVersion, words: readonly string[], first: number, last: number): Loadable<SearchResult> => {
  const db = useSQLiteContext();
  return useQuery(async () => {
    if (words.length === 0) return { hits: [], total: 0 };
    const where = `version = ? AND book BETWEEN ? AND ? AND ${words.map(() => "text LIKE ? ESCAPE '\\'").join(' AND ')}`;
    const values = [version, first, last, ...words.map(likePattern)];
    const [hits, count] = await Promise.all([
      db.getAllAsync<SearchHit>(
        `SELECT book, chapter, verse, text FROM verses WHERE ${where} ORDER BY text LIKE ? ESCAPE '\\' DESC, book, chapter, verse LIMIT ?`,
        ...values,
        likePattern(words.join(' ')),
        SEARCH_LIMIT,
      ),
      db.getFirstAsync<{ total: number }>(`SELECT COUNT(*) AS total FROM verses WHERE ${where}`, ...values),
    ]);
    return { hits, total: count?.total ?? hits.length };
  }, [db, version, words.join(' '), first, last]);
};
