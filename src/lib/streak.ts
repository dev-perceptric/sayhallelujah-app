import { useMemo } from 'react';

import { GRACE_DAYS_PER_MONTH, useApp } from '@/store/app';
import { addDays, fromKey, monthKey, todayKey, type DayKey } from './dates';

const MS_PER_DAY = 86_400_000;

const runFrom = (covered: ReadonlySet<DayKey>, start: DayKey): number => {
  const count = (key: DayKey, total: number): number => (covered.has(key) ? count(addDays(key, -1), total + 1) : total);
  return count(start, 0);
};

/** Longest run of consecutive covered days. */
const longestRun = (covered: ReadonlySet<DayKey>): number => {
  const sorted = [...covered].sort();
  const { best } = sorted.reduce(
    (acc, key, index) => {
      const previous = sorted[index - 1];
      const gap = previous ? Math.round((fromKey(key).getTime() - fromKey(previous).getTime()) / MS_PER_DAY) : 0;
      const run = gap === 1 ? acc.run + 1 : 1;
      return { run, best: Math.max(acc.best, run) };
    },
    { run: 0, best: 0 },
  );
  return best;
};

export type StreakInfo = {
  current: number;
  longest: number;
  doneToday: boolean;
  graceLeft: number;
  prayed: ReadonlySet<DayKey>;
  grace: ReadonlySet<DayKey>;
};

export const useStreak = (): StreakInfo => {
  const prayedDays = useApp((s) => s.prayedDays);
  const graceDays = useApp((s) => s.graceDays);
  return useMemo(() => {
    const today = todayKey();
    const prayed = new Set(prayedDays);
    const grace = new Set(graceDays);
    const covered = new Set([...prayedDays, ...graceDays]);
    const doneToday = prayed.has(today);
    const current = runFrom(covered, doneToday ? today : addDays(today, -1));
    const usedThisMonth = graceDays.filter((day) => monthKey(day) === monthKey(today)).length;
    return { current, longest: Math.max(current, longestRun(covered)), doneToday, graceLeft: Math.max(0, GRACE_DAYS_PER_MONTH - usedThisMonth), prayed, grace };
  }, [prayedDays, graceDays]);
};
