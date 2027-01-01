/* eslint-disable ts-patterns/no-magic-numbers -- the numbers are the published Gregorian Easter rule */
import { addDays, toKey, type DayKey } from './dates';

const NOON = 12;
const ASH_WEDNESDAY_BEFORE_EASTER = 46;

/** Western Easter Sunday, from the "anonymous Gregorian" rule. */
export const easterSunday = (year: number): DayKey => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return toKey(new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1, NOON));
};

export const ashWednesday = (year: number): DayKey => addDays(easterSunday(year), -ASH_WEDNESDAY_BEFORE_EASTER);
