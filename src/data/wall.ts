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

export const containsBlockedWord = (text: string): boolean => {
  const lower = text.toLowerCase();
  return BLOCKED_WORDS.some((word) => lower.includes(word));
};
