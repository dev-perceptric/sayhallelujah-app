/* eslint-disable ts-patterns/no-magic-numbers -- sample data: prayer counts and minutes ago */
import type { WallPost, WallTopic } from '@/store/app';

/**
 * Sample posts so the Prayer Wall has something to show while it runs on this phone only.
 * They are labeled as samples in the UI. Remove them once the wall reads from the server.
 */
const MINUTE_MS = 60_000;
const ago = (minutes: number): string => new Date(Date.now() - minutes * MINUTE_MS).toISOString();

export const SAMPLE_POSTS: WallPost[] = [
  { id: 'sample-1', name: 'Maria', topic: 'Healing', text: 'Please pray for my dad. He has surgery on Monday and we are all a little scared.', createdAt: ago(12), prayers: 24, mine: false },
  { id: 'sample-2', name: 'Anonymous', topic: 'Work', text: 'Starting a new job tomorrow. Praying for peace and for kind coworkers.', createdAt: ago(40), prayers: 11, mine: false },
  { id: 'sample-3', name: 'James', topic: 'Family', text: 'My son and I have not spoken in months. Pray that our hearts soften toward each other.', createdAt: ago(65), prayers: 58, mine: false },
  { id: 'sample-4', name: 'Ruth', topic: 'Thanks', text: 'Praise report! My friend\'s scan came back clear. Thank you all for praying.', createdAt: ago(190), prayers: 96, mine: false },
];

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
