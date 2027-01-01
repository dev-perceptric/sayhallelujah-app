/** Dates are stored as local calendar keys like "2026-12-12". */
export type DayKey = string;

const PART_LENGTH = 2;
const MS_PER_DAY = 86_400_000;
const NOON = 12;
const DAYS_PER_WEEK = 7;
const SUNDAY = 0;
const MONDAY_OFFSET = 6;

const pad = (value: number): string => String(value).padStart(PART_LENGTH, '0');

export const toKey = (date: Date): DayKey => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromKey = (key: DayKey): Date => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1, NOON);
};

export const todayKey = (): DayKey => toKey(new Date());

export const addDays = (key: DayKey, days: number): DayKey => toKey(new Date(fromKey(key).getTime() + days * MS_PER_DAY));

/** Whole days from one date to another. Negative when the second one comes first. */
export const daysBetween = (from: DayKey, to: DayKey): number => Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / MS_PER_DAY);

export const monthKey = (key: DayKey): string => key.slice(0, key.lastIndexOf('-'));

/** Monday-first week that contains the given day. */
export const weekOf = (key: DayKey): DayKey[] => {
  const weekday = fromKey(key).getDay();
  const back = weekday === SUNDAY ? MONDAY_OFFSET : weekday - 1;
  const monday = addDays(key, -back);
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(monday, index));
};

/** Every day of the month that contains the given day, with leading blanks for a Monday-first grid. */
export const monthGrid = (key: DayKey): (DayKey | null)[] => {
  const first = fromKey(key);
  const start = new Date(first.getFullYear(), first.getMonth(), 1, NOON);
  const end = new Date(first.getFullYear(), first.getMonth() + 1, 0, NOON);
  const weekday = start.getDay();
  const blanks = weekday === SUNDAY ? MONDAY_OFFSET : weekday - 1;
  const days = Array.from({ length: end.getDate() }, (_, index) => toKey(new Date(start.getFullYear(), start.getMonth(), index + 1, NOON)));
  return [...Array.from({ length: blanks }, () => null), ...days];
};

/** The first day of the month a number of months away. */
export const addMonths = (key: DayKey, months: number): DayKey => {
  const date = fromKey(key);
  return toKey(new Date(date.getFullYear(), date.getMonth() + months, 1, NOON));
};

export const monthName = (key: DayKey): string => fromKey(key).toLocaleDateString('en-US', { month: 'long' });

export const shortDay = (key: DayKey, today: DayKey): string => {
  if (key === today) return 'Today';
  if (key === addDays(today, -1)) return 'Yesterday';
  return fromKey(key).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const MORNING_ENDS = 12;
const AFTERNOON_ENDS = 17;

export const greeting = (date: Date = new Date()): string => {
  const hour = date.getHours();
  if (hour < MORNING_ENDS) return 'Good morning';
  if (hour < AFTERNOON_ENDS) return 'Good afternoon';
  return 'Good evening';
};

/** Day of the year, used to rotate the daily verse and prayer. */
export const dayOfYear = (key: DayKey): number => {
  const date = fromKey(key);
  const start = new Date(date.getFullYear(), 0, 1, NOON);
  return Math.round((date.getTime() - start.getTime()) / MS_PER_DAY);
};
