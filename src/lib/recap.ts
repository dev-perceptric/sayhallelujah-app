import { sessionById } from '@/data/prayers';
import type { AppState } from '@/store/app';
import { addDays, fromKey, toKey, weekOf, type DayKey } from './dates';

const SUNDAY = 0;
const MONDAY = 1;
const DAYS_PER_WEEK = 7;

export type WeekRecap = {
  /** Monday to Sunday. */
  days: DayKey[];
  prayed: boolean[];
  daysPrayed: number;
  minutes: number;
  sessions: number;
  /** The topic prayed most often, like "peace". Null when no sessions were finished. */
  topTopic: string | null;
  thanks: number;
  newPrayers: number;
  answered: number;
};

export type RecapSource = Pick<AppState, 'prayedDays' | 'prayerLog' | 'gratitude' | 'myPrayers'>;

/** Counts how often each item shows up and returns the most common one. Ties go to the one seen first. */
const mostCommon = (items: string[]): string | null => {
  const counts = new Map<string, number>();
  items.forEach((item) => counts.set(item, (counts.get(item) ?? 0) + 1));
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return ranked[0]?.[0] ?? null;
};

/** What happened in the Monday-to-Sunday week that holds the given day. */
export const weekRecap = (s: RecapSource, anyDay: DayKey): WeekRecap => {
  const days = weekOf(anyDay);
  const inWeek = (day: DayKey | undefined): boolean => day !== undefined && days.includes(day);
  const prayed = days.map((day) => s.prayedDays.includes(day));
  const log = s.prayerLog.filter((entry) => inWeek(entry.day));
  const topics = log.map((entry) => sessionById(entry.sessionId)?.theme).filter((topic): topic is string => Boolean(topic));
  return {
    days,
    prayed,
    daysPrayed: prayed.filter(Boolean).length,
    minutes: log.reduce((sum, entry) => sum + entry.minutes, 0),
    sessions: log.length,
    topTopic: mostCommon(topics),
    thanks: s.gratitude.filter((entry) => inWeek(entry.day)).length,
    newPrayers: s.myPrayers.filter((prayer) => inWeek(toKey(new Date(prayer.createdAt)))).length,
    answered: s.myPrayers.filter((prayer) => inWeek(prayer.answeredOn)).length,
  };
};

/** A day in last week, counted from the given day. */
export const lastWeek = (day: DayKey): DayKey => addDays(day, -DAYS_PER_WEEK);

/** The week worth a Today card: this week on Sunday, last week on Monday, none on other days. */
export const recapToShow = (today: DayKey): DayKey | null => {
  const weekday = fromKey(today).getDay();
  if (weekday === SUNDAY) return today;
  if (weekday === MONDAY) return lastWeek(today);
  return null;
};

/** "Dec 8 – 14", or "Nov 30 – Dec 6" when the week spans two months. */
export const weekLabel = (recap: WeekRecap): string => {
  const first = fromKey(recap.days[0] ?? '');
  const last = fromKey(recap.days[recap.days.length - 1] ?? '');
  const start = first.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const sameMonth = first.getMonth() === last.getMonth();
  const end = last.toLocaleDateString('en-US', sameMonth ? { day: 'numeric' } : { month: 'short', day: 'numeric' });
  return `${start} – ${end}`;
};

/** "You prayed 5 days this week." */
export const recapHeadline = (recap: WeekRecap, thisWeek: boolean): string => {
  const when = thisWeek ? 'this week' : 'last week';
  if (recap.daysPrayed === 0) return `A fresh start is one prayer away.`;
  if (recap.daysPrayed === DAYS_PER_WEEK) return `You prayed every day ${when} 🔥`;
  return `You prayed ${recap.daysPrayed} ${recap.daysPrayed === 1 ? 'day' : 'days'} ${when}.`;
};

/** "Your top topic was peace." */
export const recapTopicLine = (recap: WeekRecap): string | null => (recap.topTopic ? `Your top topic was ${recap.topTopic}.` : null);

const GOOD_WEEK = 4;

/** A closing line that fits how the week went. */
export const recapNote = (recap: WeekRecap): string => {
  if (recap.daysPrayed === 0) return 'Start with two minutes tomorrow. God is glad to hear from you.';
  if (recap.daysPrayed === DAYS_PER_WEEK) return 'A perfect week. Hallelujah!';
  if (recap.daysPrayed >= GOOD_WEEK) return 'What a week. Keep showing up.';
  return 'Every prayer counts. Try for one more day next week.';
};

/** The word that goes with a count: "session" for 1, "sessions" for the rest. */
export const plural = (count: number, one: string, many: string): string => (count === 1 ? one : many);
