import Constants, { ExecutionEnvironment } from 'expo-constants';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import type { Widget } from 'expo-widgets';
import { useEffect } from 'react';
import { AppState as PhoneState, Platform } from 'react-native';

import { refLabel } from '@/data/books';
import { verseForDay } from '@/data/verses';
import { addDays, fromKey, todayKey } from '@/lib/dates';
import { streakOn } from '@/lib/streak';
import { getState, subscribe, type AppState } from '@/store/app';
import type { StreakWidgetProps } from '@/widgets/StreakWidget';
import type { VerseWidgetProps } from '@/widgets/VerseWidget';

/** Days of verses handed to the widget ahead of time, so it stays fresh when the app is closed. */
const VERSE_DAYS = 7;
const STREAK_DAYS = 3;

type Widgets = { verse: Widget<VerseWidgetProps>; streak: Widget<StreakWidgetProps> };

let widgets: Promise<Widgets | null> | null = null;

/** Widgets need an iPhone development or App Store build. Expo Go and the web preview skip them. */
const loadWidgets = (): Promise<Widgets | null> => {
  widgets ??= (async () => {
    if (Platform.OS !== 'ios' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return null;
    try {
      const [verse, streak] = await Promise.all([import('@/widgets/VerseWidget'), import('@/widgets/StreakWidget')]);
      return { verse: verse.default, streak: streak.default };
    } catch (error) {
      console.warn('Widgets are not available in this build', error);
      return null;
    }
  })();
  return widgets;
};

/** Now for today, so the entry shows right away, and midnight for the days after. */
const entryDate = (offset: number, now: Date): Date => {
  if (offset === 0) return now;
  const day = fromKey(addDays(todayKey(), offset));
  return new Date(day.getFullYear(), day.getMonth(), day.getDate());
};

const verseText = async (db: SQLiteDatabase, s: AppState, offset: number): Promise<VerseWidgetProps> => {
  const ref = verseForDay(addDays(todayKey(), offset), s.topics);
  const rows = await db.getAllAsync<{ text: string }>(
    'SELECT text FROM verses WHERE version = ? AND book = ? AND chapter = ? AND verse BETWEEN ? AND ? ORDER BY verse',
    s.version,
    ref.book,
    ref.chapter,
    ref.from,
    ref.to ?? ref.from,
  );
  return { reference: refLabel(ref), text: rows.map((row) => row.text).join(' ') };
};

const updateWidgets = async (db: SQLiteDatabase): Promise<void> => {
  const loaded = await loadWidgets();
  if (!loaded) return;
  const s = getState();
  const now = new Date();
  const offsets = (count: number) => Array.from({ length: count }, (_, offset) => offset);
  try {
    const verses = await Promise.all(offsets(VERSE_DAYS).map((offset) => verseText(db, s, offset)));
    loaded.verse.updateTimeline(verses.map((props, offset) => ({ date: entryDate(offset, now), props })));
    loaded.streak.updateTimeline(
      offsets(STREAK_DAYS).map((offset) => {
        const { current, doneToday } = streakOn(s.prayedDays, s.graceDays, addDays(todayKey(), offset));
        return { date: entryDate(offset, now), props: { streak: current, prayedToday: doneToday } };
      }),
    );
  } catch (error) {
    console.warn('Could not update the widgets', error);
  }
};

const widgetSignature = (s: AppState): string => JSON.stringify([s.topics, s.version, s.prayedDays.length, s.graceDays.length, todayKey()]);

/** Keeps the Home Screen and Lock Screen widgets in step with the app. Renders nothing. */
export function WidgetSync() {
  const db = useSQLiteContext();

  useEffect(() => {
    let signature = '';
    const check = () => {
      const next = widgetSignature(getState());
      if (next === signature) return;
      signature = next;
      updateWidgets(db);
    };
    const first = setTimeout(check, 0);
    const store = subscribe(check);
    const phone = PhoneState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearTimeout(first);
      store();
      phone.remove();
    };
  }, [db]);

  return null;
}
