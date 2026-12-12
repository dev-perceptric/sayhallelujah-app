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
