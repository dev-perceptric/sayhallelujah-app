import { QUIZZES, type Quiz } from '@/data/quizzes';
import { daysBetween, type DayKey } from './dates';

/** The day the first quiz in the list is used. */
const FIRST_DAY: DayKey = '2027-01-01';
const ANSWERS = 4;
/** The usual numbers for a simple random sequence. The same start always gives the same sequence. */
const MIX = 48271;
const MIX_LIMIT = 2147483647;
const QUESTION_GAP = 7919;

const cycle = (value: number, length: number): number => ((value % length) + length) % length;

export const quizFor = (day: DayKey): Quiz => QUIZZES[cycle(daysBetween(FIRST_DAY, day), QUIZZES.length)]!;

/** Where each answer sits on screen. The same all day, and different from question to question. */
export const answerOrder = (day: DayKey, question: number): number[] => {
  let random = ((cycle(daysBetween(FIRST_DAY, day), MIX_LIMIT - 1) + 1) * MIX + question * QUESTION_GAP) % MIX_LIMIT;
  const order = Array.from({ length: ANSWERS }, (_, answer) => answer);
  // Swaps each place with a random one before it, from the end.
  for (let place = ANSWERS - 1; place > 0; place -= 1) {
    random = (((random * MIX) % MIX_LIMIT) * MIX) % MIX_LIMIT;
    const other = random % (place + 1);
    [order[place], order[other]] = [order[other]!, order[place]!];
  }
  return order;
};

export const scoreOf = (answers: readonly number[]): number => answers.filter((answer) => answer === 0).length;

const ALMOST = 3;
/** A kind word for every score. */
export const scoreLine = (score: number, total: number): string => {
  if (score === total) return 'Every one right!';
  if (score >= ALMOST) return 'Well done!';
  if (score > 0) return 'Good going!';
  return 'Thanks for playing!';
};

/** The result as a message for a friend. It never gives the answers away. */
export const shareQuiz = (title: string, answers: readonly number[]): string =>
  `SayHallelujah Bible quiz: ${title}\n${answers.map((answer) => (answer === 0 ? '🟩' : '🟨')).join('')} ${scoreOf(answers)} of ${answers.length}\nhttps://sayhallelujah.app`;
