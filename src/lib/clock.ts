/** A time of day, stored as minutes after midnight. 420 is 7:00 AM. */
export type Clock = number;

const MINUTES_PER_HOUR = 60;
const HOURS_PER_HALF_DAY = 12;
const HOURS_PER_DAY = 24;
const HALF_HOURS_PER_HOUR = 2;
const HALF_HOUR = 30;
const PART_LENGTH = 2;

export const clock = (hour: number, minute = 0): Clock => hour * MINUTES_PER_HOUR + minute;

export const clockHour = (value: Clock): number => Math.floor(value / MINUTES_PER_HOUR);

export const clockMinute = (value: Clock): number => value % MINUTES_PER_HOUR;

export const clockLabel = (value: Clock): string => {
  const hour = clockHour(value);
  const suffix = hour < HOURS_PER_HALF_DAY ? 'AM' : 'PM';
  const shown = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;
  return `${shown}:${String(clockMinute(value)).padStart(PART_LENGTH, '0')} ${suffix}`;
};

/** Reads labels like "7:00 AM" or "9:30 PM". Returns null when the label is not a time. */
export const parseClock = (label: string): Clock | null => {
  const [time = '', suffix = ''] = label.trim().split(' ');
  const [hour, minute] = time.split(':').map(Number);
  if (hour === undefined || minute === undefined || Number.isNaN(hour) || Number.isNaN(minute)) return null;
  const afternoon = suffix.toUpperCase() === 'PM' ? HOURS_PER_HALF_DAY : 0;
  return clock((hour % HOURS_PER_HALF_DAY) + afternoon, minute);
};

/** The given time on the same calendar day as `day`. */
export const clockOn = (value: Clock, day: Date = new Date()): Date =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), clockHour(value), clockMinute(value));

export const clockOf = (date: Date): Clock => clock(date.getHours(), date.getMinutes());

/** Every half hour of the day, for platforms without a native time wheel. */
export const HALF_HOURS: Clock[] = Array.from({ length: HOURS_PER_DAY * HALF_HOURS_PER_HOUR }, (_, index) => index * HALF_HOUR);
