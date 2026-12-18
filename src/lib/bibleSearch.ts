import { BOOK_NAMES, type PassageRef } from '@/data/books';

export type SearchScope = 'all' | 'old' | 'new';

export const SEARCH_SCOPES: readonly { value: SearchScope; label: string }[] = [
  { value: 'all', label: 'Whole Bible' },
  { value: 'old', label: 'Old' },
  { value: 'new', label: 'New' },
];

const OLD_TESTAMENT_BOOKS = 39;
const LAST_BOOK = BOOK_NAMES.length;

/** First and last book number for each scope. */
export const SCOPE_BOOKS: Record<SearchScope, { first: number; last: number }> = {
  all: { first: 1, last: LAST_BOOK },
  old: { first: 1, last: OLD_TESTAMENT_BOOKS },
  new: { first: OLD_TESTAMENT_BOOKS + 1, last: LAST_BOOK },
};

/** Ideas shown before anyone types. */
export const SEARCH_IDEAS = ['fear not', 'peace', 'strength', 'rest', 'love', 'hope', 'forgive', 'John 3:16', 'Psalm 23'] as const;

/** Short forms people type that a plain "starts with" match would miss. */
const BOOK_ALIASES: Record<string, (typeof BOOK_NAMES)[number]> = {
  jn: 'John',
  mt: 'Matthew',
  mk: 'Mark',
  lk: 'Luke',
  jas: 'James',
  prov: 'Proverbs',
  sos: 'Song of Solomon',
  songofsongs: 'Song of Solomon',
};

const MIN_BOOK_LETTERS = 2;
const MIN_WORD_LETTERS = 2;

/**
 * Spaces and dots inside a book name.
 * Matches the space in "1 Cor" and the dot in "Ps."; leaves "John" alone.
 * Try it: https://regex101.com/?regex=%5B%5Cs.%5D&flags=g&testString=1%20Cor.
 */
const SPACES_AND_DOTS = /[\s.]/g;

/**
 * A book, a chapter, and maybe verses.
 * Matches "John 3:16", "1 cor 13", "Ps 23:1-4" and "Psalm 23"; rejects "fear not" and "John".
 * Try it: https://regex101.com/?regex=%5E%5Cs*(%5Cd%3F%5Cs*%5Ba-z%5D%5Ba-z.%20%5D*%3F)%5Cs*(%5Cd%2B)(%3F%3A%3A(%5Cd%2B)(%3F%3A%5Cs*%5B-%E2%80%93%5D%5Cs*(%5Cd%2B))%3F)%3F%5Cs*%24&flags=i&testString=John%203%3A16
 */
const REFERENCE = /^\s*(\d?\s*[a-z][a-z. ]*?)\s*(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?\s*$/i;

/**
 * Anything that is not a letter or an apostrophe, to split text into words.
 * Splits "Fear not, little flock" at the space and comma; keeps "lord's" whole.
 * Try it: https://regex101.com/?regex=%5B%5Ea-z'%5D%2B&testString=fear%20not%2C%20lord's
 */
const NOT_WORD = /[^a-z']+/;

/**
 * Characters that mean something in a pattern.
 * Matches the dot in "a.b" and the star in "a*"; leaves "peace" alone.
 * Try it: https://regex101.com/?regex=%5B.*%2B%3F%5E%24%7B%7D()%7C%5B%5C%5D%5C%5C%5D&flags=g&testString=a.b%20a*
 */
const PATTERN_CHARACTERS = /[.*+?^${}()|[\]\\]/g;

const squash = (text: string): string => text.toLowerCase().replace(SPACES_AND_DOTS, '');

const bookNumber = (name: string): number => BOOK_NAMES.findIndex((book) => book === name) + 1;

const findBook = (typed: string): number | null => {
  const key = squash(typed);
  if (key.length < MIN_BOOK_LETTERS) return null;
  const alias = BOOK_ALIASES[key];
  if (alias) return bookNumber(alias);
  const index = BOOK_NAMES.findIndex((name) => squash(name).startsWith(key));
  return index >= 0 ? index + 1 : null;
};

/** Reads a typed reference such as "John 3:16". A chapter with no verse gives from 0. */
export const parseReference = (query: string): PassageRef | null => {
  const match = REFERENCE.exec(query);
  if (!match?.[1] || !match[2]) return null;
  const book = findBook(match[1]);
  if (!book) return null;
  const from = Number(match[3] ?? 0);
  const to = match[4] ? Number(match[4]) : undefined;
  return { book, chapter: Number(match[2]), from, to };
};

/** Words to look for, each at least two letters. */
export const searchWords = (query: string): string[] =>
  query
    .toLowerCase()
    .split(NOT_WORD)
    .filter((word) => word.length >= MIN_WORD_LETTERS);

export type TextPart = { text: string; match: boolean };

const escapeForPattern = (word: string): string => word.replace(PATTERN_CHARACTERS, '\\$&');

/** Splits verse text so the searched words can be drawn in bold. */
export const markMatches = (text: string, words: readonly string[]): TextPart[] => {
  if (words.length === 0) return [{ text, match: false }];
  /**
   * Any searched word, in any case, kept in the split result.
   * For words ["peace"], matches "Peace" in "Peace I leave"; rejects "pace".
   * Try it: https://regex101.com/?regex=(peace)&flags=gi&testString=Peace%20I%20leave%20pace
   */
  const anyWord = new RegExp(`(${words.map(escapeForPattern).join('|')})`, 'gi');
  return text
    .split(anyWord)
    .filter((part) => part.length > 0)
    .map((part) => ({ text: part, match: words.includes(part.toLowerCase()) }));
};
