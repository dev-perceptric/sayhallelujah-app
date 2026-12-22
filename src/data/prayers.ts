/* eslint-disable ts-patterns/no-magic-numbers -- content data: lengths in minutes and scripture references */
import { dayOfYear, type DayKey } from '@/lib/dates';
import type { PassageRef } from './books';
import type { CoverKey } from './covers';
import type { PhotoKey } from './photos';
import { SLEEP_SCRIPTS } from './sleepScripts';

export type SessionKind = 'prayer' | 'sleep' | 'reflection';

export type Session = {
  id: string;
  kind: SessionKind;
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
  /** Sleep stories are built around a Bible passage. */
  passage?: PassageRef;
};

export const SESSIONS: Session[] = [
  {
    id: 'morning-peace',
    kind: 'prayer',
    theme: 'peace',
    title: 'Morning prayer for peace',
    subtitle: 'Start the day still',
    minutes: 2,
    photo: 'rose',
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
    theme: 'peace',
    title: 'When you feel anxious',
    subtitle: 'Peace',
    minutes: 2,
    photo: 'lake',
    cover: 'peace',
    premium: false,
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
    theme: 'healing',
    title: 'A prayer for healing',
    subtitle: 'Healing',
    minutes: 2,
    photo: 'grass',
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
    theme: 'family',
    title: 'Pray for your family',
    subtitle: 'Family',
    minutes: 2,
    photo: 'hill',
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
    theme: 'work',
    title: 'Before work',
    subtitle: 'Work',
    minutes: 2,
    photo: 'coffee',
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
    theme: 'comfort',
    title: 'When you are grieving',
    subtitle: 'Grief',
    minutes: 2,
    photo: 'dusk',
    cover: 'grief',
    premium: true,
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
    theme: 'thankfulness',
    title: 'Give thanks',
    subtitle: 'Thankfulness',
    minutes: 2,
    photo: 'meadow',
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
    photo: 'pines',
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
    minutes: 11,
    photo: 'dusk',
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
    minutes: 10,
    photo: 'candle',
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
    minutes: 11,
    photo: 'nightLake',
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
    minutes: 10,
    photo: 'night',
    premium: true,
    body: SLEEP_SCRIPTS['psalm-121'] ?? [],
    passage: { book: 19, chapter: 121, from: 1, to: 8 },
  },
];

export const sessionById = (id: string): Session | undefined => SESSIONS.find((session) => session.id === id);

/** Topic tiles in the Library, each opening a guided prayer. */
export const TOPIC_TILES: { title: string; session: string; cover: CoverKey }[] = [
  { title: 'Peace', session: 'anxiety', cover: 'peace' },
  { title: 'Healing', session: 'healing', cover: 'healing' },
  { title: 'Family', session: 'family', cover: 'family' },
  { title: 'Work', session: 'work', cover: 'work' },
  { title: 'Grief', session: 'grief', cover: 'grief' },
  { title: 'Thankfulness', session: 'thanks', cover: 'thanks' },
];

const TOPIC_SESSION: Record<string, string> = {
  Anxiety: 'anxiety',
  Health: 'healing',
  Family: 'family',
  Relationships: 'family',
  Work: 'work',
  Money: 'work',
  Grief: 'grief',
  Thankfulness: 'thanks',
};

/** Today's guided prayer: rotates through the person's topics, starting with the morning prayer. */
export const prayerForDay = (day: DayKey, topics: readonly string[]): Session => {
  const ids = ['morning-peace', ...topics.map((topic) => TOPIC_SESSION[topic]).filter((id): id is string => Boolean(id))];
  const unique = [...new Set(ids)];
  const id = unique[dayOfYear(day) % unique.length] ?? 'morning-peace';
  return sessionById(id) ?? SESSIONS[0]!;
};

export const SLEEP_SESSIONS = SESSIONS.filter((session) => session.kind === 'sleep' || session.kind === 'reflection');
