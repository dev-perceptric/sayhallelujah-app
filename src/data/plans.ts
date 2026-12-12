/* eslint-disable ts-patterns/no-magic-numbers -- content data: scripture references */
import type { PassageRef } from './books';
import type { PhotoKey } from './photos';

export type PlanDay = { title: string; passage: PassageRef; prompt: string };
export type Plan = { id: string; title: string; label: string; photo: PhotoKey; minutes: number; days: PlanDay[] };

const day = (title: string, book: number, chapter: number, from: number, to: number, prompt: string): PlanDay => ({
  title,
  passage: { book, chapter, from, to },
  prompt,
});

export const PLANS: Plan[] = [
  {
    id: 'advent',
    title: '25 Days of Hallelujah',
    label: 'Advent challenge',
    photo: 'candle',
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
    id: 'anxious-hearts',
    title: 'Psalms for anxious hearts',
    label: '7-day plan',
    photo: 'lake',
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
    photo: 'ocean',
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
];

export const planById = (id: string): Plan | undefined => PLANS.find((plan) => plan.id === id);

const DECEMBER = 11;
const ADVENT_LAST_DAY = 25;

/** The plan to feature on Today: Advent in December, otherwise the anxious-hearts plan. */
export const featuredPlan = (date: Date = new Date()): { plan: Plan; dayNumber: number | null } => {
  const isAdvent = date.getMonth() === DECEMBER && date.getDate() <= ADVENT_LAST_DAY;
  return isAdvent
    ? { plan: PLANS[0]!, dayNumber: date.getDate() }
    : { plan: PLANS[1]!, dayNumber: null };
};
