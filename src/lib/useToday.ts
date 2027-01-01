import { useSyncExternalStore } from 'react';
import { AppState as PhoneState } from 'react-native';

import { todayKey, type DayKey } from './dates';

const MINUTE_MS = 60_000;
const listeners = new Set<() => void>();
const check = (): void => listeners.forEach((listener) => listener());

let stop: (() => void) | undefined;
const start = (): (() => void) => {
  const phone = PhoneState.addEventListener('change', (next) => {
    if (next === 'active') check();
  });
  const timer = setInterval(check, MINUTE_MS);
  return () => {
    phone.remove();
    clearInterval(timer);
  };
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  stop ??= start();
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stop?.();
    stop = undefined;
  };
};

/** Today's date. Screens that use it move on by themselves after midnight, even if the app stayed open all night. */
export const useToday = (): DayKey => useSyncExternalStore(subscribe, todayKey, todayKey);

const hourNow = (): number => new Date().getHours();
/** The hour on the clock, from 0 to 23. */
export const useClockHour = (): number => useSyncExternalStore(subscribe, hourNow, hourNow);
