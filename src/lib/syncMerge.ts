import type { AppState, GratitudeEntry, MyPrayer, Note, PrayerLogEntry } from '@/store/app';

/** Settings follow one side as a whole. Lists and journals combine both sides. */
const SETTING_KEYS = [
  'onboarded', 'topics', 'minutes', 'version', 'voice', 'background', 'displayName', 'lastRead',
  'reminders', 'prayerDays', 'prayerTimes', 'sameTime', 'eveningTime', 'weeklyRecap',
] as const satisfies readonly (keyof AppState)[];

const LIST_KEYS = [
  'prayedDays', 'graceDays', 'myPostIds', 'hiddenPosts', 'bookmarks', 'gratitude', 'myPrayers', 'prayerLog',
  'highlights', 'notes', 'planDays', 'quizDays', 'steps', 'minutesPrayed', 'trialStartedOn', 'askedToSave',
] as const satisfies readonly (keyof AppState)[];

export const SYNCED_KEYS = [...SETTING_KEYS, ...LIST_KEYS];
type SyncedKey = (typeof SYNCED_KEYS)[number];
export type SyncedState = Pick<AppState, SyncedKey>;

/** Which side wins for settings: the phone in use, or the account being signed in to. */
export type Prefer = 'local' | 'remote';

export const pickSynced = (s: AppState): SyncedState =>
  Object.fromEntries(SYNCED_KEYS.map((key) => [key, s[key]])) as SyncedState;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);

const records = <T>(value: unknown, valid: (item: Record<string, unknown>) => boolean): T[] =>
  Array.isArray(value) ? value.filter((item): item is T => isRecord(item) && valid(item)) : [];

const union = (a: string[], b: string[]): string[] => [...new Set([...a, ...b])].sort();

/** Keeps the first item for each key, so the preferred side goes first. */
const uniqueBy = <T>(items: T[], key: (item: T) => string): T[] => {
  const seen = new Set<string>();
  return items.filter((item) => {
    const id = key(item);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

const ordered = <T>(local: T[], remote: T[], prefer: Prefer): T[] => (prefer === 'local' ? [...local, ...remote] : [...remote, ...local]);

const mergePrayers = (local: MyPrayer[], remote: MyPrayer[], prefer: Prefer): MyPrayer[] => {
  const answered = new Map([...remote, ...local].filter((p) => p.answeredOn).map((p) => [p.id, p.answeredOn]));
  return uniqueBy(ordered(local, remote, prefer), (p) => p.id)
    .map((p) => ({ ...p, answeredOn: p.answeredOn ?? answered.get(p.id) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const mergeNotes = (local: Record<string, Note>, remote: Record<string, Note>): Record<string, Note> =>
  Object.fromEntries(
    [...new Set([...Object.keys(local), ...Object.keys(remote)])].map((key) => {
      const newer = [local[key], remote[key]]
        .filter((note): note is Note => Boolean(note))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
      return [key, newer];
    }),
  ) as Record<string, Note>;

const mergePlanDays = (local: Record<string, number[]>, remote: Record<string, unknown>): Record<string, number[]> =>
  Object.fromEntries(
    [...new Set([...Object.keys(local), ...Object.keys(remote)])].map((plan) => {
      const theirs = Array.isArray(remote[plan]) ? remote[plan].filter((day): day is number => typeof day === 'number') : [];
      return [plan, [...new Set([...(local[plan] ?? []), ...theirs])].sort((a, b) => a - b)];
    }),
  );

/** Each day keeps the side that got further, since answers are in question order. */
const mergeQuizDays = (local: Record<string, number[]>, remote: Record<string, unknown>): Record<string, number[]> => {
  const merged = { ...local };
  for (const [day, answers] of Object.entries(remote)) {
    if (!Array.isArray(answers) || !answers.every((answer) => typeof answer === 'number')) continue;
    if (answers.length > (local[day]?.length ?? 0)) merged[day] = answers;
  }
  return merged;
};

const laterStep = (local: AppState['steps'], remote: Record<string, unknown>): AppState['steps'] => {
  const verse = [local.verse, typeof remote.verse === 'string' ? remote.verse : undefined].filter(Boolean).sort().pop();
  const prayer = [local.prayer, typeof remote.prayer === 'string' ? remote.prayer : undefined].filter(Boolean).sort().pop();
  return { ...(verse ? { verse } : {}), ...(prayer ? { prayer } : {}) };
};

const earliest = (a: string | null, b: unknown): string | null => {
  const days = [a, typeof b === 'string' ? b : null].filter((day): day is string => Boolean(day)).sort();
  return days[0] ?? null;
};

/** Settings from the server, kept only when they have the right shape. */
const remoteSettings = (local: SyncedState, remote: Record<string, unknown>): Partial<SyncedState> =>
  Object.fromEntries(
    SETTING_KEYS.filter((key) => key in remote && typeof remote[key] === typeof local[key] && Array.isArray(remote[key]) === Array.isArray(local[key]))
      .map((key) => [key, remote[key]]),
  );

/**
 * Combines this phone's data with the copy saved on the account.
 * Nothing is lost: days, prayers, journal entries and notes from both sides are kept.
 */
export const mergeStates = (local: SyncedState, remote: Record<string, unknown>, prefer: Prefer): SyncedState => {
  const settings = prefer === 'remote' ? remoteSettings(local, remote) : {};
  const gratitude = records<GratitudeEntry>(remote.gratitude, (g) => typeof g.id === 'string' && typeof g.day === 'string' && typeof g.text === 'string');
  const prayers = records<MyPrayer>(remote.myPrayers, (p) => typeof p.id === 'string' && typeof p.text === 'string' && typeof p.createdAt === 'string');
  const log = records<PrayerLogEntry>(remote.prayerLog, (e) => typeof e.day === 'string' && typeof e.sessionId === 'string' && typeof e.minutes === 'number');
  const notes = isRecord(remote.notes) ? (Object.fromEntries(Object.entries(remote.notes).filter(([, n]) => isRecord(n) && typeof n.text === 'string' && typeof n.updatedAt === 'string')) as Record<string, Note>) : {};
  const highlights = isRecord(remote.highlights) ? (Object.fromEntries(Object.entries(remote.highlights).filter(([, color]) => typeof color === 'string')) as AppState['highlights']) : {};

  return {
    ...local,
    ...settings,
    onboarded: local.onboarded || remote.onboarded === true,
    prayedDays: union(local.prayedDays, strings(remote.prayedDays)),
    graceDays: union(local.graceDays, strings(remote.graceDays)),
    myPostIds: union(local.myPostIds, strings(remote.myPostIds)),
    hiddenPosts: union(local.hiddenPosts, strings(remote.hiddenPosts)),
    bookmarks: union(local.bookmarks, strings(remote.bookmarks)),
    gratitude: uniqueBy(ordered(local.gratitude, gratitude, prefer), (g) => g.day).sort((a, b) => b.day.localeCompare(a.day)),
    myPrayers: mergePrayers(local.myPrayers, prayers, prefer),
    prayerLog: uniqueBy([...local.prayerLog, ...log], (e) => `${e.day}|${e.sessionId}`).sort((a, b) => a.day.localeCompare(b.day)),
    highlights: prefer === 'local' ? { ...highlights, ...local.highlights } : { ...local.highlights, ...highlights },
    notes: mergeNotes(local.notes, notes),
    planDays: mergePlanDays(local.planDays, isRecord(remote.planDays) ? remote.planDays : {}),
    quizDays: mergeQuizDays(local.quizDays, isRecord(remote.quizDays) ? remote.quizDays : {}),
    steps: laterStep(local.steps, isRecord(remote.steps) ? remote.steps : {}),
    minutesPrayed: Math.max(local.minutesPrayed, typeof remote.minutesPrayed === 'number' ? remote.minutesPrayed : 0),
    trialStartedOn: earliest(local.trialStartedOn, remote.trialStartedOn),
    askedToSave: local.askedToSave || remote.askedToSave === true,
  };
};
