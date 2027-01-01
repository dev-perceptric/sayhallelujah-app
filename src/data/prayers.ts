/* eslint-disable ts-patterns/no-magic-numbers -- content data: lengths in minutes and scripture references */
import { dayOfYear, fromKey, type DayKey } from '@/lib/dates';
import type { PassageRef } from './books';
import type { CoverKey } from './covers';
import { EVENINGS, MORNINGS } from './dailyPrayers';
import { NOW_PRAYERS } from './nowPrayers';
import type { PhotoKey } from './photos';
import { PSALM_TEXT, READER_TRACKS } from './psalms';
import { SLEEP_SCRIPTS } from './sleepScripts';
import { TOPIC_PRAYERS } from './topicPrayers';
import type { Topic } from './verses';

export type SessionKind = 'prayer' | 'sleep' | 'reflection';

export type Session = {
  id: string;
  kind: SessionKind;
  /** The topic people pick in onboarding that this prayer belongs to. */
  topic?: Topic;
  title: string;
  subtitle: string;
  minutes: number;
  /** One word for what the session is about, used in the weekly recap ("Your top topic was peace"). */
  theme: string;
  photo: PhotoKey;
  /** A drawn cover, shown in place of the photo. */
  cover?: CoverKey;
  premium: boolean;
  /** The spoken text, one paragraph per cue in the voice recording. */
  body: string[];
  /** The Bible passage a sleep story or prayer is built around. */
  passage?: PassageRef;
  /** The person who recorded it. These sessions have one voice, so there's no voice to choose. */
  reader?: string;
  /** Shows a line to a real person under the words, for prayers people open on a very hard day. */
  help?: true;
};

/** Written first: one prayer for each of six topics, a morning, an evening and four sleep stories. */
const FIRST_SESSIONS: Session[] = [
  {
    id: 'morning-peace',
    kind: 'prayer',
    theme: 'peace',
    title: 'Morning prayer for peace',
    subtitle: 'Start the day still',
    minutes: 2,
    photo: 'jesusShore',
    premium: false,
    body: [
      'Take a slow breath in, and let it out. You are here, and God is here with you.',
      'Lord, thank You for this new morning. Before the noise of the day begins, I give it to You. Every plan, every meeting, every worry that is waiting for me.',
      'Where my mind is racing, slow it down. Where my heart is heavy, carry what I cannot. Let Your peace, which is bigger than I can understand, guard my heart and my thoughts today.',
      'Help me notice the good You have already placed in front of me. Help me be kind when it is hard and patient when I am tired.',
      'I trust You with this day. Amen.',
    ],
  },
  {
    id: 'anxiety',
    kind: 'prayer',
    topic: 'Anxiety',
    theme: 'peace',
    title: 'When you feel anxious',
    subtitle: 'Peace',
    minutes: 2,
    photo: 'jesusWater',
    cover: 'peace',
    premium: false,
    help: true,
    body: [
      'Breathe in slowly. Breathe out. Notice your feet on the ground and the air in your lungs.',
      'Father, my thoughts are loud right now. I name what I am afraid of, and I place each fear in Your hands, one by one.',
      'You told us not to worry about tomorrow, because You are already there. You know what I need before I ask.',
      'Calm my body. Quiet my mind. Remind me that I am held, that I am not alone, and that nothing can separate me from Your love.',
      'I choose to rest in You right now, in this moment. Amen.',
    ],
  },
  {
    id: 'healing',
    kind: 'prayer',
    topic: 'Health',
    theme: 'healing',
    title: 'A prayer for healing',
    subtitle: 'Healing',
    minutes: 2,
    photo: 'jesusHeal',
    cover: 'healing',
    premium: true,
    body: [
      'Lord, You are the God who heals. You saw the sick, You touched them, and You made them whole.',
      'I bring You my body and the bodies of the people I love. Bring rest where there is pain, strength where there is weakness, and wisdom to every doctor and nurse.',
      'While we wait for healing, heal our fear too. Give us hope for today and courage for tomorrow.',
      'We trust Your timing and Your goodness. Amen.',
    ],
  },
  {
    id: 'family',
    kind: 'prayer',
    topic: 'Family',
    theme: 'family',
    title: 'Pray for your family',
    subtitle: 'Family',
    minutes: 2,
    photo: 'familyTable',
    cover: 'family',
    premium: true,
    body: [
      'Father, thank You for my family, the one I was born into and the one You have gathered around me.',
      'Bless each of them by name today. Where there is distance, bring us close. Where there are hurt words, bring forgiveness. Where there is tiredness, bring rest.',
      'Make our home a place of patience and laughter. Help me love them the way You love me.',
      'Amen.',
    ],
  },
  {
    id: 'work',
    kind: 'prayer',
    topic: 'Work',
    theme: 'work',
    title: 'Before work',
    subtitle: 'Work',
    minutes: 2,
    photo: 'jesusCarpenter',
    cover: 'work',
    premium: true,
    body: [
      'Lord, I give You the work in front of me today.',
      'Give me focus for the hard tasks and humility for the small ones. Let me do my work well, as if I were doing it for You.',
      'Bless the people I work with. Help me be honest, fair and kind, even when I am under pressure.',
      'When the day is done, help me leave it in Your hands. Amen.',
    ],
  },
  {
    id: 'grief',
    kind: 'prayer',
    topic: 'Grief',
    theme: 'comfort',
    title: 'When you are grieving',
    subtitle: 'Grief',
    minutes: 2,
    photo: 'jesusThomas',
    cover: 'grief',
    premium: true,
    help: true,
    body: [
      'God, You are close to the brokenhearted. I need You close right now.',
      'I miss what I have lost. I do not have to pretend I am fine with You. Hold my tears and my questions.',
      'Thank You for the love that makes this hurt so much. Thank You for every good memory.',
      'Carry me through today, one hour at a time. Amen.',
    ],
  },
  {
    id: 'thanks',
    kind: 'prayer',
    topic: 'Thankfulness',
    theme: 'thankfulness',
    title: 'Give thanks',
    subtitle: 'Thankfulness',
    minutes: 2,
    photo: 'grandmaBible',
    cover: 'thanks',
    premium: false,
    body: [
      'Lord, before I ask You for anything, I want to thank You.',
      'Thank You for breath in my lungs and this new day. Thank You for the people who love me and for the ones I get to love.',
      'Thank You for the prayers You have answered, and for the ones You answered in ways I did not expect.',
      'Hallelujah. You are good, and Your love lasts forever. Amen.',
    ],
  },
  {
    id: 'evening',
    kind: 'reflection',
    theme: 'reflection',
    title: 'Evening reflection',
    subtitle: 'Look back on your day',
    minutes: 2,
    photo: 'moonClouds',
    premium: false,
    body: [
      'Find a comfortable place and let your shoulders drop.',
      'Think back over today. Where did you feel close to God? Where did you feel far away?',
      'What is one thing you are thankful for from today? Hold it for a moment and say thank You.',
      'Is there anything you need to let go of before you sleep? Give it to God now.',
      'Lord, thank You for this day. Watch over me tonight. Amen.',
    ],
  },
  {
    id: 'storm',
    kind: 'sleep',
    theme: 'rest',
    title: 'Jesus calms the storm',
    subtitle: 'Mark 4',
    minutes: 12,
    photo: 'jesusStorm',
    premium: true,
    body: SLEEP_SCRIPTS['storm'] ?? [],
    passage: { book: 41, chapter: 4, from: 35, to: 41 },
  },
  {
    id: 'lost-sheep',
    kind: 'sleep',
    theme: 'rest',
    title: 'The lost sheep',
    subtitle: 'Luke 15',
    minutes: 11,
    photo: 'jesusSheep',
    premium: true,
    body: SLEEP_SCRIPTS['lost-sheep'] ?? [],
    passage: { book: 42, chapter: 15, from: 3, to: 7 },
  },
  {
    id: 'psalm-23',
    kind: 'sleep',
    theme: 'rest',
    title: 'Psalm 23 at night',
    subtitle: 'Psalm 23',
    minutes: 12,
    photo: 'jesusLamb',
    premium: false,
    body: SLEEP_SCRIPTS['psalm-23'] ?? [],
    passage: { book: 19, chapter: 23, from: 1, to: 6 },
  },
  {
    id: 'psalm-121',
    kind: 'sleep',
    theme: 'rest',
    title: 'He who keeps you',
    subtitle: 'Psalm 121',
    minutes: 11,
    photo: 'mountainDawn',
    premium: true,
    body: SLEEP_SCRIPTS['psalm-121'] ?? [],
    passage: { book: 19, chapter: 121, from: 1, to: 8 },
  },
];

export const SESSIONS: Session[] = [...FIRST_SESSIONS, ...TOPIC_PRAYERS, ...MORNINGS, ...EVENINGS, ...NOW_PRAYERS];

const PSALM_BOOK = 19;
const SECONDS_PER_MINUTE = 60;

const psalm = (chapter: number, title: string, photo: PhotoKey, premium = true): Session => {
  const id = `read-psalm-${chapter}`;
  const body = PSALM_TEXT[chapter] ?? [];
  const track = READER_TRACKS[id];
  return {
    id,
    kind: 'sleep',
    theme: 'rest',
    title,
    subtitle: `Psalm ${chapter}`,
    minutes: Math.max(1, Math.round((track?.seconds ?? SECONDS_PER_MINUTE) / SECONDS_PER_MINUTE)),
    photo,
    premium,
    body,
    passage: { book: PSALM_BOOK, chapter, from: 1, to: body.length },
    reader: track?.reader,
  };
};

/** Psalms for sleep, read by LibriVox volunteers. They play in this order, one after another, all night. */
export const PSALM_SESSIONS: Session[] = [
  psalm(23, 'The Lord is my shepherd', 'jesusSheep', false),
  psalm(4, 'I will lie down in peace', 'nightLake'),
  psalm(121, 'I lift up my eyes', 'mountainDawnTwo', false),
  psalm(91, 'Under His wings', 'sparrow', false),
  psalm(46, 'Be still', 'lake', false),
  psalm(27, 'My light', 'oilLamp'),
  psalm(3, 'I lay down and slept', 'moonClouds'),
  psalm(8, 'The moon and the stars', 'desertStars'),
  psalm(16, 'The path of life', 'path'),
  psalm(34, 'Taste and see', 'lilies'),
  psalm(37, 'Rest in the Lord', 'riceTerraces'),
  psalm(42, 'As the deer', 'deerStream'),
  psalm(62, 'My soul waits', 'dusk'),
  psalm(63, 'Through the night watches', 'desertDusk'),
  psalm(84, 'Even the sparrow has found a home', 'chapelSea'),
  psalm(103, 'Bless the Lord, my soul', 'abrahamStars'),
  psalm(116, 'Return to your rest', 'campfire'),
  psalm(130, 'More than watchmen wait', 'lighthouse'),
  psalm(139, 'You know me', 'desertStarsTwo'),
  psalm(131, 'Like a child at rest', 'night'),
].filter((session) => session.reader);

export const sessionById = (id: string): Session | undefined => [...SESSIONS, ...PSALM_SESSIONS].find((session) => session.id === id);

/** The psalm after this one. The last one leads back to the first. */
export const nextPsalm = (id: string): Session | undefined => {
  const index = PSALM_SESSIONS.findIndex((session) => session.id === id);
  return index === -1 ? undefined : PSALM_SESSIONS[(index + 1) % PSALM_SESSIONS.length];
};

const topicPrayers = (topic: Topic): Session[] => SESSIONS.filter((session) => session.topic === topic);
const pickById = (...ids: string[]): Session[] => ids.map(sessionById).filter((session) => session !== undefined);

/* ---------- Groups of prayers ---------- */

export type PrayerGroup = { id: string; title: string; line: string; photo: PhotoKey; cover?: CoverKey; sessions: Session[] };

/** Topic tiles in the Library. */
export const TOPIC_GROUPS: (PrayerGroup & { cover: CoverKey })[] = [
  { id: 'peace', title: 'Peace', line: 'For anxious days.', photo: 'noahDove', cover: 'peace', sessions: topicPrayers('Anxiety') },
  { id: 'healing', title: 'Healing', line: 'For your body, and for the people you love.', photo: 'hospitalHands', cover: 'healing', sessions: topicPrayers('Health') },
  { id: 'family', title: 'Family', line: 'For the people closest to you.', photo: 'soldierHome', cover: 'family', sessions: topicPrayers('Family') },
  { id: 'work', title: 'Work', line: 'For the day ahead of you.', photo: 'farmer', cover: 'work', sessions: topicPrayers('Work') },
  { id: 'money', title: 'Money', line: 'For tight months and big worries.', photo: 'breadWine', cover: 'money', sessions: topicPrayers('Money') },
  { id: 'relationships', title: 'Relationships', line: 'For friendship, marriage and making peace.', photo: 'couplePray', cover: 'relationships', sessions: topicPrayers('Relationships') },
  { id: 'grief', title: 'Grief', line: 'For when you miss someone.', photo: 'oldCouple', cover: 'grief', sessions: topicPrayers('Grief') },
  { id: 'thankfulness', title: 'Thankfulness', line: 'For the good things, big and small.', photo: 'sunflowers', cover: 'thanks', sessions: topicPrayers('Thankfulness') },
  { id: 'purpose', title: 'Purpose', line: 'For when you need to know the next step.', photo: 'jesusWalk', cover: 'purpose', sessions: topicPrayers('Purpose') },
  { id: 'sleep', title: 'Sleep', line: 'For long nights and busy minds.', photo: 'desertStars', cover: 'sleep', sessions: topicPrayers('Sleep') },
];

const NIGHTS_BEFORE_FIRST_EVENING = 3;
/** One reflection for each night, Sunday first. The original "Evening reflection" is Wednesday's. */
const EVENING_BY_WEEKDAY: Session[] = [
  ...EVENINGS.slice(0, NIGHTS_BEFORE_FIRST_EVENING),
  ...pickById('evening'),
  ...EVENINGS.slice(NIGHTS_BEFORE_FIRST_EVENING),
];

export const NOW_GROUP: PrayerGroup = { id: 'now', title: 'Right now', line: 'One minute each, for when you need God close.', photo: 'jesusWater', sessions: NOW_PRAYERS };
export const MORNING_GROUP: PrayerGroup = {
  id: 'morning',
  title: 'Mornings',
  line: 'A prayer to start each day of the week.',
  photo: 'galilee',
  sessions: [...pickById('morning-peace'), ...MORNINGS],
};
export const EVENING_GROUP: PrayerGroup = {
  id: 'evening',
  title: 'Evenings',
  line: 'Look back on your day with God, then let it go.',
  photo: 'campfire',
  sessions: EVENING_BY_WEEKDAY,
};

export const groupById = (id: string): PrayerGroup | undefined =>
  [...TOPIC_GROUPS, NOW_GROUP, MORNING_GROUP, EVENING_GROUP].find((group) => group.id === id);

export const SLEEP_SESSIONS: Session[] = [...pickById('evening'), ...topicPrayers('Sleep'), ...SESSIONS.filter((session) => session.kind === 'sleep')];

/* ---------- Today's picks ---------- */

const canPlay = (plus: boolean) => (session: Session) => plus || !session.premium;

/** What Today can offer: this weekday's morning prayer, then every prayer in the person's topics. Sleep waits for the evening. */
export const prayersForDay = (day: DayKey, topics: readonly string[], plus: boolean): Session[] => {
  const morning = MORNINGS[fromKey(day).getDay()] ?? MORNINGS[0]!;
  const mine = SESSIONS.filter((session) => session.topic && session.topic !== 'Sleep' && topics.includes(session.topic));
  return [morning, ...mine.filter(canPlay(plus))];
};

/** Today's guided prayer. Takes turns through everything Today can offer, and stays the same all day. */
export const prayerForDay = (day: DayKey, topics: readonly string[], plus: boolean): Session => {
  const choices = prayersForDay(day, topics, plus);
  return choices[dayOfYear(day) % choices.length] ?? SESSIONS[0]!;
};

const EVERY_OTHER = 2;

/** Tonight's reflection. People who chose Sleep get a sleep prayer every other night. */
export const eveningForDay = (day: DayKey, topics: readonly string[], plus: boolean): Session => {
  const count = dayOfYear(day);
  const sleep = topics.includes('Sleep') && count % EVERY_OTHER === 0 ? topicPrayers('Sleep').filter(canPlay(plus)) : [];
  const reflection = EVENING_BY_WEEKDAY[fromKey(day).getDay()] ?? SESSIONS[0]!;
  return sleep[(count / EVERY_OTHER) % sleep.length] ?? reflection;
};
