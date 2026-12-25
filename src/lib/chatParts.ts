import type { PassageRef } from '@/data/books';
import { parseReference } from './bibleSearch';

export type ChatPart = { kind: 'text'; text: string } | { kind: 'passage'; passage: PassageRef } | { kind: 'help' };

const HELP = 'help';

/**
 * A marker the chat puts where a verse or the help card goes. The part in the brackets is kept by split.
 * Matches "[[John 3:16]]" and "[[help]]"; leaves "[John 3:16]" alone.
 * Try it: https://regex101.com/?regex=%5C%5B%5C%5B(%5B%5E%5B%5C%5D%5D%2B)%5C%5D%5C%5D&flags=g&testString=Read%20%5B%5BJohn%203%3A16%5D%5D
 */
const MARKER = /\[\[([^[\]]+)\]\]/;

const markerPart = (marker: string): ChatPart => {
  if (marker.trim().toLowerCase() === HELP) return { kind: 'help' };
  const passage = parseReference(marker);
  // A reference the app can't look up stays readable as plain words.
  return passage ? { kind: 'passage', passage } : { kind: 'text', text: marker.trim() };
};

/** Splits an answer into words, passages to look up in the app's own Bible, and the help card. */
export const chatParts = (answer: string): ChatPart[] =>
  answer
    .split(MARKER)
    .map((part, index): ChatPart => (index % 2 === 1 ? markerPart(part) : { kind: 'text', text: part.trim() }))
    .filter((part) => part.kind !== 'text' || part.text.length > 0);
