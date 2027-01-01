import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';
import { AppState as PhoneState, Platform } from 'react-native';

import { clock, parseClock, type Clock } from '@/lib/clock';
import { addDays, monthKey, todayKey, type DayKey } from '@/lib/dates';

export type BibleVersion = 'KJV' | 'WEB';
export type DailyMinutes = 3 | 5 | 10;
export type Highlight = 'yellow' | 'green' | 'pink';
export type Voice = 'Sarah' | 'Brian';
export type Background = 'Piano' | 'Rain' | 'Choir' | 'None';
export type Appearance = 'system' | 'light' | 'dark';
export type WallTopic = 'Healing' | 'Family' | 'Work' | 'Thanks' | 'Other';

export type GratitudeEntry = { id: string; day: DayKey; text: string };
export type MyPrayer = { id: string; text: string; createdAt: string; answeredOn?: DayKey };
export type Note = { text: string; updatedAt: string };
/** One finished session, for the weekly recap. */
export type PrayerLogEntry = { day: DayKey; sessionId: string; minutes: number };

/** What the Bible guide noticed about a message: someone may hurt themselves, or someone isn't safe. */
export type Urgent = 'none' | 'self_harm' | 'danger';
export type GuideVerse = { book: number; chapter: number; from: number; to: number };
/** One message with the Bible guide. `suggest` is a plan or prayer in the app, such as "plan:grief". */
export type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string; urgent?: Urgent; verses?: GuideVerse[]; prayer?: string | null; suggest?: string | null };

/** Home screen steps. Each holds the last day it was done. */
export type DayStep = 'verse' | 'prayer';

export type Reminders = { morning: boolean; evening: boolean; wall: boolean; health: boolean };

/** The App Store subscription as RevenueCat last reported it. */
export type PlusStatus = { active: boolean; trial: boolean; expiresAt: string | null; willRenew: boolean };

export type AppState = {
  onboarded: boolean;
  topics: string[];
  minutes: DailyMinutes;
  /** Daily prayer reminder, one entry per weekday. Index 0 is Sunday. */
  prayerDays: boolean[];
  prayerTimes: Clock[];
  /** True while every weekday shares one reminder time. */
  sameTime: boolean;
  /** Evening nudge, sent only on days the person has not prayed yet. */
  eveningTime: Clock;
  version: BibleVersion;
  voice: Voice;
  background: Background;
  /** How fast the Bible is read aloud. 1 is normal. */
  readRate: number;
  /** One-time hints the person has closed, by id. */
  tipsSeen: string[];
  /** Light, dark, or follow the phone. Kept on this phone only. */
  appearance: Appearance;
  trialStartedOn: DayKey | null;
  prayedDays: DayKey[];
  graceDays: DayKey[];
  minutesPrayed: number;
  gratitude: GratitudeEntry[];
  myPrayers: MyPrayer[];
  displayName: string;
  myPostIds: string[];
  prayedFor: string[];
  hiddenPosts: string[];
  highlights: Record<string, Highlight>;
  notes: Record<string, Note>;
  bookmarks: string[];
  planDays: Record<string, number[]>;
  lastRead: { book: number; chapter: number };
  reminders: Reminders;
  /** Sunday evening note with the week's recap. */
  weeklyRecap: boolean;
  steps: Partial<Record<DayStep, DayKey>>;
  /** Messages with the Bible guide. They stay on this phone and never sync. */
  chat: ChatMessage[];
  /** True once the person agreed to send messages to OpenAI through our server. */
  chatAgreed: boolean;
  /** True once we have asked the person to save their account. */
  askedToSave: boolean;
  prayerLog: PrayerLogEntry[];
  /** Answers to each day's quiz, in order. 0 is always the right one. */
  quizDays: Record<DayKey, number[]>;
  /** The saved account this phone last synced with. Stays on the phone. */
  syncedUserId: string | null;
  /** Subscription from the App Store. Stays on the phone; RevenueCat restores it on a new one. */
  plus: PlusStatus | null;
};

const PSALMS = 19;
const PSALM_23 = 23;
const STORAGE_KEY = 'sayhallelujah.state.v1';
const SAVE_DELAY_MS = 250;
export const GRACE_DAYS_PER_MONTH = 2;
const DEFAULT_MINUTES: DailyMinutes = 5;
const ID_RADIX = 36;
/** Older messages drop off, so the saved state stays small. */
const MAX_CHAT = 60;
const ID_RANDOM_START = 2;
const WEEKDAYS = 7;
const MORNING_HOUR = 7;
export const DEFAULT_PRAYER_TIME: Clock = clock(MORNING_HOUR);
const EVENING_HOUR = 20;
const EVENING_MINUTE = 30;
const DEFAULT_EVENING_TIME: Clock = clock(EVENING_HOUR, EVENING_MINUTE);

export const everyDay = <T>(value: T): T[] => Array.from({ length: WEEKDAYS }, () => value);

const initialState: AppState = {
  onboarded: false,
  topics: [],
  minutes: DEFAULT_MINUTES,
  prayerDays: everyDay(true),
  prayerTimes: everyDay(DEFAULT_PRAYER_TIME),
  sameTime: true,
  eveningTime: DEFAULT_EVENING_TIME,
  version: 'KJV',
  voice: 'Sarah',
  background: 'Piano',
  readRate: 1,
  appearance: 'system',
  tipsSeen: [],
  trialStartedOn: null,
  prayedDays: [],
  graceDays: [],
  minutesPrayed: 0,
  gratitude: [],
  myPrayers: [],
  displayName: '',
  myPostIds: [],
  prayedFor: [],
  hiddenPosts: [],
  highlights: {},
  notes: {},
  bookmarks: [],
  planDays: {},
  askedToSave: false,
  chat: [],
  chatAgreed: false,
  prayerLog: [],
  quizDays: {},
  syncedUserId: null,
  plus: null,
  lastRead: { book: PSALMS, chapter: PSALM_23 },
  reminders: { morning: true, evening: true, wall: true, health: false },
  weeklyRecap: true,
  steps: {},
};

type Backend = { read: () => string | null; write: (value: string) => void; clear: () => void };

const webBackend: Backend = {
  read: () => globalThis.localStorage?.getItem(STORAGE_KEY) ?? null,
  write: (value) => globalThis.localStorage?.setItem(STORAGE_KEY, value),
  clear: () => globalThis.localStorage?.removeItem(STORAGE_KEY),
};

const nativeBackend: Backend = {
  read: () => Storage.getItemSync(STORAGE_KEY),
  write: (value) => Storage.setItemSync(STORAGE_KEY, value),
  clear: () => {
    Storage.removeItemSync(STORAGE_KEY);
  },
};

const backend = Platform.OS === 'web' ? webBackend : nativeBackend;

type SavedState = Partial<AppState> & { reminderTime?: string };

/** Older versions kept one reminder label like "7:00 AM". Spread it across the week. */
const migrate = ({ reminderTime, ...saved }: SavedState): Partial<AppState> => {
  if (saved.prayerTimes || reminderTime === undefined) return saved;
  return { ...saved, prayerTimes: everyDay(parseClock(reminderTime) ?? DEFAULT_PRAYER_TIME) };
};

const load = (): AppState => {
  try {
    const raw = backend.read();
    return raw ? { ...initialState, ...migrate(JSON.parse(raw) as SavedState) } : initialState;
  } catch {
    return initialState;
  }
};

let state: AppState = load();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;

const notify = (): void => listeners.forEach((listener) => listener());

const scheduleSave = (): void => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    backend.write(JSON.stringify(state));
  }, SAVE_DELAY_MS);
};

/** Saves at once when the app is put away, so the last tap is never lost. */
PhoneState.addEventListener('change', (next) => {
  if (next === 'active' || saveTimer === undefined) return;
  clearTimeout(saveTimer);
  saveTimer = undefined;
  backend.write(JSON.stringify(state));
});

export const getState = (): AppState => state;

export const setState = (update: (current: AppState) => Partial<AppState>): void => {
  state = { ...state, ...update(state) };
  notify();
  scheduleSave();
};

export const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Read a slice of app state. Return stored values, never new arrays or objects, from the selector. */
export const useApp = <T>(selector: (current: AppState) => T): T =>
  useSyncExternalStore(subscribe, () => selector(state), () => selector(state));

export const newId = (): string => `${Date.now().toString(ID_RADIX)}${Math.random().toString(ID_RADIX).slice(ID_RANDOM_START)}`;

const toggle = <T>(list: T[], item: T): T[] => (list.includes(item) ? list.filter((value) => value !== item) : [...list, item]);

/* ---------- actions ---------- */

export const actions = {
  setTopics: (topics: string[]) => setState(() => ({ topics })),
  toggleTopic: (topic: string) => setState((s) => ({ topics: toggle(s.topics, topic) })),
  setMinutes: (minutes: DailyMinutes) => setState(() => ({ minutes })),
  /** Onboarding choice: one time for the whole week. Turns the daily reminder on. */
  setPrayerTimeForAll: (time: Clock) =>
    setState((s) => ({ prayerTimes: everyDay(time), sameTime: true, reminders: { ...s.reminders, morning: true } })),
  setPrayerTime: (weekday: number, time: Clock) =>
    setState((s) => ({ prayerTimes: s.prayerTimes.map((current, index) => (index === weekday ? time : current)) })),
  togglePrayerDay: (weekday: number) =>
    setState((s) => ({ prayerDays: s.prayerDays.map((on, index) => (index === weekday ? !on : on)) })),
  /** Turning "same time" back on copies the first active day's time to every day. */
  setSameTime: (sameTime: boolean) =>
    setState((s) => {
      const first = s.prayerDays.findIndex(Boolean);
      const time = s.prayerTimes[Math.max(first, 0)] ?? DEFAULT_PRAYER_TIME;
      return sameTime ? { sameTime, prayerTimes: everyDay(time) } : { sameTime };
    }),
  setEveningTime: (eveningTime: Clock) => setState(() => ({ eveningTime })),
  setVersion: (version: BibleVersion) => setState(() => ({ version })),
  setVoice: (voice: Voice) => setState(() => ({ voice })),
  setBackground: (background: Background) => setState(() => ({ background })),
  setReadRate: (readRate: number) => setState(() => ({ readRate })),
  setAppearance: (appearance: Appearance) => setState(() => ({ appearance })),
  seeTip: (id: string) => setState((s) => ({ tipsSeen: s.tipsSeen.includes(id) ? s.tipsSeen : [...s.tipsSeen, id] })),
  setReminder: (key: keyof Reminders, on: boolean) => setState((s) => ({ reminders: { ...s.reminders, [key]: on } })),
  setWeeklyRecap: (on: boolean) => setState(() => ({ weeklyRecap: on })),
  setPlus: (plus: PlusStatus) => setState(() => ({ plus })),

  finishOnboarding: (startTrial: boolean) =>
    setState((s) => ({ onboarded: true, trialStartedOn: startTrial ? todayKey() : s.trialStartedOn })),

  startTrial: () => setState((s) => ({ trialStartedOn: s.trialStartedOn ?? todayKey() })),

  /** Marks today as prayed. Spends a grace day to cover yesterday when that keeps the streak alive. */
  sayHallelujah: () =>
    setState((s) => {
      const today = todayKey();
      if (s.prayedDays.includes(today)) return {};
      const yesterday = addDays(today, -1);
      const dayBefore = addDays(today, -1 - 1);
      const covered = new Set([...s.prayedDays, ...s.graceDays]);
      const graceUsedThisMonth = s.graceDays.filter((day) => monthKey(day) === monthKey(today)).length;
      const needsGrace = !covered.has(yesterday) && covered.has(dayBefore) && graceUsedThisMonth < GRACE_DAYS_PER_MONTH;
      return {
        prayedDays: [...s.prayedDays, today],
        graceDays: needsGrace ? [...s.graceDays, yesterday] : s.graceDays,
      };
    }),

  markStep: (step: DayStep) => setState((s) => ({ steps: { ...s.steps, [step]: todayKey() } })),

  addMinutes: (minutes: number) => setState((s) => ({ minutesPrayed: s.minutesPrayed + minutes })),

  /** Records a finished session once per day, adds its minutes and counts it for the recap. */
  logSession: (sessionId: string, minutes: number) =>
    setState((s) => {
      const day = todayKey();
      if (s.prayerLog.some((entry) => entry.day === day && entry.sessionId === sessionId)) return { minutesPrayed: s.minutesPrayed + minutes };
      return { minutesPrayed: s.minutesPrayed + minutes, prayerLog: [...s.prayerLog, { day, sessionId, minutes }] };
    }),

  answerQuiz: (day: DayKey, answer: number) => setState((s) => ({ quizDays: { ...s.quizDays, [day]: [...(s.quizDays[day] ?? []), answer] } })),

  saveGratitude: (text: string) =>
    setState((s) => {
      const today = todayKey();
      const rest = s.gratitude.filter((entry) => entry.day !== today);
      return { gratitude: [{ id: newId(), day: today, text }, ...rest] };
    }),

  addMyPrayer: (text: string) =>
    setState((s) => ({ myPrayers: [{ id: newId(), text, createdAt: new Date().toISOString() }, ...s.myPrayers] })),
  answerPrayer: (id: string) =>
    setState((s) => ({ myPrayers: s.myPrayers.map((p) => (p.id === id ? { ...p, answeredOn: todayKey() } : p)) })),
  removeMyPrayer: (id: string) => setState((s) => ({ myPrayers: s.myPrayers.filter((p) => p.id !== id) })),

  agreeToChat: () => setState(() => ({ chatAgreed: true })),
  addChat: (message: Omit<ChatMessage, 'id'>): string => {
    const id = newId();
    setState((s) => ({ chat: [...s.chat, { ...message, id }].slice(-MAX_CHAT) }));
    return id;
  },
  removeChat: (id: string) => setState((s) => ({ chat: s.chat.filter((message) => message.id !== id) })),
  clearChat: () => setState(() => ({ chat: [] })),

  setDisplayName: (displayName: string) => setState(() => ({ displayName })),
  markAskedToSave: () => setState(() => ({ askedToSave: true })),
  addMyPost: (postId: string) => setState((s) => ({ myPostIds: [...s.myPostIds, postId] })),
  setPrayedFor: (prayedFor: string[]) => setState(() => ({ prayedFor })),
  setPrayed: (postId: string, prayed: boolean) =>
    setState((s) => ({ prayedFor: prayed ? [...new Set([...s.prayedFor, postId])] : s.prayedFor.filter((id) => id !== postId) })),
  hidePost: (postId: string) => setState((s) => ({ hiddenPosts: [...s.hiddenPosts, postId] })),
  unhidePost: (postId: string) => setState((s) => ({ hiddenPosts: s.hiddenPosts.filter((id) => id !== postId) })),

  setHighlight: (key: string, color: Highlight | null) =>
    setState((s) => {
      const { [key]: _removed, ...rest } = s.highlights;
      return { highlights: color ? { ...rest, [key]: color } : rest };
    }),
  setNote: (key: string, text: string) =>
    setState((s) => {
      const { [key]: _removed, ...rest } = s.notes;
      return { notes: text.trim() ? { ...rest, [key]: { text: text.trim(), updatedAt: new Date().toISOString() } } : rest };
    }),
  toggleBookmark: (key: string) => setState((s) => ({ bookmarks: toggle(s.bookmarks, key) })),
  setLastRead: (book: number, chapter: number) => setState(() => ({ lastRead: { book, chapter } })),

  /** The plan read from last goes to the end of the list, so Today can offer it first. */
  togglePlanDay: (planId: string, day: number) =>
    setState((s) => {
      const { [planId]: done = [], ...rest } = s.planDays;
      return { planDays: { ...rest, [planId]: toggle(done, day) } };
    }),

  /** Deletes everything stored on this phone and returns to onboarding. */
  deleteEverything: () => {
    clearTimeout(saveTimer);
    saveTimer = undefined;
    backend.clear();
    state = initialState;
    notify();
  },
};
