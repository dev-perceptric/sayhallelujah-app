/* eslint-disable ts-patterns/no-magic-numbers -- content data: scripture references */
import { ashWednesday, easterSunday } from '@/lib/easter';
import { addDays, daysBetween, toKey } from '@/lib/dates';
import type { PassageRef } from './books';
import { LENT_DAYS } from './lent';
import { MORE_PLANS } from './morePlans';
import type { PhotoKey } from './photos';

export type PlanDay = {
  title: string;
  passage: PassageRef;
  prompt: string;
  prayer?: string;
  photo?: PhotoKey;
  /** The part of the plan this day belongs to, shown as a heading. */
  section?: string;
  /** For a day outside the count, such as a Sunday in Lent. */
  name?: string;
};
/** How the Library sorts plans, in the order the chips appear. */
export const PLAN_GROUPS = ['Hard days', 'Everyday life', 'Faith and prayer', 'Bible stories', 'Seasons'] as const;
export type PlanGroup = (typeof PLAN_GROUPS)[number];
export type Plan = { id: string; title: string; label: string; group: PlanGroup; photo: PhotoKey; minutes: number; days: PlanDay[] };

const day = (title: string, book: number, chapter: number, from: number, to: number, prompt: string): PlanDay => ({
  title,
  passage: { book, chapter, from, to },
  prompt,
});

const LENT = 'lent';

export const PLANS: Plan[] = [
  { id: LENT, title: '40 Days with Jesus', label: 'A journey to Easter', group: 'Seasons', photo: 'jesusWalkTwo', minutes: 3, days: LENT_DAYS },
  {
    id: 'advent',
    title: '25 Days of Hallelujah',
    label: 'Advent challenge',
    group: 'Seasons',
    photo: 'nativity',
    minutes: 6,
    days: [
      day('A light in the darkness', 23, 9, 2, 7, 'Where do you need God\'s light this season?'),
      day('A sign called Immanuel', 23, 7, 10, 14, 'What does "God with us" mean for your week?'),
      day('From little Bethlehem', 33, 5, 2, 5, 'God chose a small town. Where might He be working in small things?'),
      day('A shoot from Jesse', 23, 11, 1, 10, 'Picture the peace this passage describes. Pray for one place that needs it.'),
      day('Comfort my people', 23, 40, 1, 11, 'Who could use a word of comfort from you today?'),
      day('A righteous Branch', 24, 33, 14, 16, 'Thank God for one promise He has kept in your life.'),
      day('My messenger', 39, 3, 1, 4, 'What would it look like to make room for Jesus this week?'),
      day('An angel visits Zechariah', 42, 1, 5, 17, 'Is there a prayer you stopped praying? Bring it back to God.'),
      day('Zechariah waits in silence', 42, 1, 18, 25, 'Spend one quiet minute with God before you move on.'),
      day('The angel visits Mary', 42, 1, 26, 33, 'How would you respond to news this big?'),
      day('Let it be', 42, 1, 34, 38, 'Pray Mary\'s words: "Let it be done to me according to your word."'),
      day('Mary visits Elizabeth', 42, 1, 39, 45, 'Who in your life helps your faith grow?'),
      day('Mary\'s song of praise', 42, 1, 46, 56, 'Write your own short song of praise today.'),
      day('John is born', 42, 1, 57, 66, 'Thank God for a new beginning you have seen this year.'),
      day('Zechariah\'s song', 42, 1, 67, 80, 'Read verse 78 again. Where have you seen God\'s mercy?'),
      day('Joseph\'s dream', 40, 1, 18, 25, 'Joseph trusted without all the answers. Where do you need that trust?'),
      day('Good news for the poor', 23, 61, 1, 3, 'Who could you bless with good news or a kind act this week?'),
      day('The road to Bethlehem', 42, 2, 1, 7, 'Jesus was born with no room ready. Make room for Him today.'),
      day('Angels and shepherds', 42, 2, 8, 14, 'Say the angels\' words out loud: "Glory to God in the highest!"'),
      day('The shepherds go and see', 42, 2, 15, 20, 'Tell someone one good thing God has done for you.'),
      day('The Word became flesh', 43, 1, 1, 14, 'Thank Jesus for coming close to us.'),
      day('Simeon sees the promise', 42, 2, 25, 32, 'Simeon waited years. Pray for patience in what you are waiting for.'),
      day('Anna gives thanks', 42, 2, 36, 38, 'List three things you are thankful for tonight.'),
      day('The wise men', 40, 2, 1, 12, 'What gift can you give Jesus this Christmas?'),
      day('Joy for all people', 42, 2, 10, 11, 'Merry Christmas. Say Hallelujah!'),
    ],
  },
  {
    id: 'new-year',
    title: 'Start the year with God',
    label: '21-day plan',
    group: 'Seasons',
    photo: 'mustard',
    minutes: 5,
    days: [
      day('Begin with God', 1, 1, 1, 5, 'What do you want God to start in you this year?'),
      day('Mercy for a new morning', 25, 3, 22, 26, 'What can you leave behind today?'),
      day('Something new', 23, 43, 18, 19, 'Where do you hope to see something new?'),
      day('Jesus prays early', 41, 1, 35, 38, 'When will you meet with God each day?'),
      day('Teach us to pray', 42, 11, 1, 4, 'Pray the Lord\'s Prayer slowly, one line at a time.'),
      day('Number your days', 19, 90, 12, 17, 'What matters most to you this year?'),
      day('Rest is a gift', 2, 20, 8, 11, 'Pick one hour this week to rest.'),
      day('Trust with your whole heart', 20, 3, 5, 6, 'What plan do you need to hand over?'),
      day('Ask for wisdom', 59, 1, 5, 6, 'Ask God about one choice you\'re facing.'),
      day('A lamp for your feet', 19, 119, 105, 112, 'What\'s the next small step?'),
      day('Planted by water', 19, 1, 1, 3, 'What helps you stay close to God?'),
      day('Stay on the vine', 43, 15, 4, 8, 'How can you stay near Jesus today?'),
      day('Be strong and brave', 6, 1, 7, 9, 'Where do you need courage?'),
      day('Cast your worry', 60, 5, 6, 7, 'Name one worry and hand it to God.'),
      day('Clean heart', 19, 51, 10, 12, 'Tell God one thing you\'re sorry for.'),
      day('Forgive as you\'re forgiven', 51, 3, 12, 14, 'Who could you forgive this week?'),
      day('Love your neighbor', 42, 10, 30, 37, 'Who could use your help today?'),
      day('Give with joy', 47, 9, 6, 8, 'What could you share this week?'),
      day('Keep going', 48, 6, 9, 10, 'Where are you tempted to give up?'),
      day('Press on', 50, 3, 12, 14, 'What are you moving toward?'),
      day('Say Hallelujah', 19, 150, 1, 6, 'Thank God out loud for these 21 days.'),
    ],
  },
  {
    id: 'anxious-hearts',
    title: 'Psalms for anxious hearts',
    label: '7-day plan',
    group: 'Hard days',
    photo: 'davidHarp',
    minutes: 5,
    days: [
      day('The Lord is my shepherd', 19, 23, 1, 6, 'Which line of this psalm do you need most today?'),
      day('Whom shall I fear?', 19, 27, 1, 5, 'Name one fear and give it to God.'),
      day('Be still', 19, 46, 1, 11, 'Set a timer for one minute and simply be still.'),
      day('Under His wings', 19, 91, 1, 6, 'Picture yourself resting under God\'s protection.'),
      day('My help comes from the Lord', 19, 121, 1, 8, 'Thank God for watching over you, day and night.'),
      day('A quiet soul', 19, 131, 1, 3, 'What would it feel like to let go of things too big for you?'),
      day('You know me', 19, 139, 1, 12, 'You are fully known and fully loved. Sit with that.'),
    ],
  },
  {
    id: 'morning-praise',
    title: 'Morning praise',
    label: '7-day plan',
    group: 'Faith and prayer',
    photo: 'creation',
    minutes: 4,
    days: [
      day('This is the day', 19, 118, 19, 24, 'Start today with one sentence of praise.'),
      day('Enter with thanks', 19, 100, 1, 5, 'Thank God for three things before breakfast.'),
      day('Bless the Lord, my soul', 19, 103, 1, 5, 'Which of God\'s benefits are you thankful for?'),
      day('New every morning', 25, 3, 22, 26, 'Where do you need a fresh start today?'),
      day('Sing a new song', 19, 96, 1, 6, 'Play a worship song and sing along.'),
      day('Rejoice always', 52, 5, 16, 18, 'Look for reasons to give thanks all day.'),
      day('Everything that has breath', 19, 150, 1, 6, 'Say Hallelujah out loud today!'),
    ],
  },
  ...MORE_PLANS,
];

export const planById = (id: string): Plan | undefined => PLANS.find((plan) => plan.id === id);

/** How many days the plan counts. Sundays in Lent have their own page, and sit outside the 40. */
export const planLength = (plan: Plan): number => plan.days.filter((item) => !item.name).length;

export const countDone = (plan: Plan, done: readonly number[] = []): number => done.filter((number) => plan.days[number - 1] && !plan.days[number - 1]?.name).length;

/** "Day 12", or the day's own name, such as "Palm Sunday". */
export const dayLabel = (plan: Plan, number: number): string =>
  plan.days[number - 1]?.name ?? `Day ${plan.days.slice(0, number).filter((item) => !item.name).length}`;

/** Where finished days are saved. Lent comes back every year, so each year starts fresh. */
export const progressKey = (id: string, date: Date = new Date()): string => (id === LENT ? `${LENT}-${date.getFullYear()}` : id);

const JANUARY = 0;
const DECEMBER = 11;
const ADVENT_LAST_DAY = 25;
const LENT_NOTICE_DAYS = 7;

/** Lent from a week before it begins until Easter, Advent until Christmas, the New Year plan through January, then anxious hearts. */
const featuredId = (date: Date): string => {
  const today = toKey(date);
  const year = date.getFullYear();
  if (today >= addDays(ashWednesday(year), -LENT_NOTICE_DAYS) && today <= easterSunday(year)) return LENT;
  if (date.getMonth() === DECEMBER) return date.getDate() <= ADVENT_LAST_DAY ? 'advent' : 'new-year';
  return date.getMonth() === JANUARY ? 'new-year' : 'anxious-hearts';
};

/** Today's place in a plan that follows the calendar. Null for the others, and when it isn't the season. */
export const calendarDay = (id: string, date: Date = new Date()): number | null => {
  if (id === 'advent') return date.getMonth() === DECEMBER && date.getDate() <= ADVENT_LAST_DAY ? date.getDate() : null;
  if (id !== LENT) return null;
  const number = daysBetween(ashWednesday(date.getFullYear()), toKey(date)) + 1;
  return number >= 1 && number <= LENT_DAYS.length ? number : null;
};

/** The first day of Lent, for as long as it's still ahead this year. */
export const startsOn = (id: string, date: Date = new Date()): string | null => {
  const start = ashWednesday(date.getFullYear());
  return id === LENT && toKey(date) < start ? start : null;
};

/** The next day to read: today's in a plan that follows the calendar, or the first one that isn't done. 0 when all are done. */
export const nextPlanDay = (plan: Plan, done: readonly number[] = [], date: Date = new Date()): number => {
  const today = calendarDay(plan.id, date);
  return today && !done.includes(today) ? today : plan.days.findIndex((_, index) => !done.includes(index + 1)) + 1;
};

/** The plans for Today: the one the person read from last, then the season's. Outside a season, their own plan is enough. */
export const plansForToday = (planDays: Record<string, number[]>, date: Date = new Date()): Plan[] => {
  const { plan: featured, dayNumber } = featuredPlan(date);
  const mine = Object.keys(planDays)
    .reverse()
    .map((key) => PLANS.find((plan) => progressKey(plan.id, date) === key))
    .find((plan) => {
      if (!plan) return false;
      const done = planDays[progressKey(plan.id, date)] ?? [];
      // Advent and Lent wait for their season.
      return done.length > 0 && nextPlanDay(plan, done, date) > 0 && ((plan.id !== LENT && plan.id !== 'advent') || calendarDay(plan.id, date) !== null);
    });
  if (!mine || mine.id === featured.id) return [featured];
  return dayNumber || startsOn(featured.id, date) ? [mine, featured] : [mine];
};

/** The plan to feature on Today. People can start most plans on any day; Advent and Lent follow the calendar. */
export const featuredPlan = (date: Date = new Date()): { plan: Plan; dayNumber: number | null } => {
  const id = featuredId(date);
  return { plan: planById(id) ?? PLANS[0]!, dayNumber: calendarDay(id, date) };
};
