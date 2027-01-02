import type { WallTopic } from '@/store/app';

const MINUTE_MS = 60_000;

export const WALL_TOPICS: WallTopic[] = ['Healing', 'Family', 'Work', 'Thanks', 'Other'];

const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;

export const timeAgo = (iso: string): string => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / MINUTE_MS));
  if (minutes < 1) return 'now';
  if (minutes < MINUTES_PER_HOUR) return `${minutes}m`;
  const hours = Math.round(minutes / MINUTES_PER_HOUR);
  return hours < HOURS_PER_DAY ? `${hours}h` : `${Math.round(hours / HOURS_PER_DAY)}d`;
};

/** Words that block a post before it reaches the wall. Expand with the server-side filter. */
const BLOCKED_WORDS = ['fuck', 'shit', 'bitch', 'cunt', 'nigger', 'faggot', 'retard'];

/**
 * Matches a blocked word only at the start of a word, like the server's `\m` check,
 * so "Scunthorpe" or "shitake" spellings inside longer words do not trip it.
 * Pattern: (?:^|[^a-z0-9])(?:fuck|shit|…) — a word start, then a blocked word.
 * Test it: https://regex101.com/?regex=%28%3F%3A%5E%7C%5B%5Ea-z0-9%5D%29%28%3F%3Afuck%7Cshit%29&flags=gi&testString=what+the+shit%0Abullshit%0AScunthorpe
 */
const BLOCKED_PATTERN = new RegExp(`(?:^|[^a-z0-9])(?:${BLOCKED_WORDS.join('|')})`, 'i');

export const containsBlockedWord = (text: string): boolean => BLOCKED_PATTERN.test(text);

/** Why someone can report a request, on the wall or in a circle. */
export const REPORT_REASONS = ['Spam or selling', 'Hurtful or hateful', 'Not a prayer request', 'Someone may be in danger'] as const;
export const DANGER = REPORT_REASONS[3];
export const CRISIS_NOTE = 'If someone is in danger right now, call 911. In the US you can also call or text 988, the Suicide & Crisis Lifeline, any time.';
