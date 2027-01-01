export type Milestone = { days: number; name: string; title: string; body: string };

/** Streaks worth a bigger moment, with what to say. `name` fits after "until". */
const MILESTONES: readonly Milestone[] = [
  { days: 3, name: '3 days in a row', title: '3 days in a row 🌱', body: 'A habit is starting to grow. Keep showing up.' },
  { days: 7, name: 'one full week', title: 'One full week 🔥', body: 'Seven days with God. That is something to celebrate.' },
  { days: 14, name: 'two weeks', title: 'Two weeks strong 💪', body: 'Fourteen days. Prayer is becoming part of your day.' },
  { days: 30, name: 'a whole month', title: 'A whole month 🏆', body: 'Thirty days in a row. Look how far you have come.' },
  { days: 50, name: '50 days', title: '50 days 🌟', body: 'Fifty days of showing up. Keep going.' },
  { days: 100, name: '100 days', title: '100 days 👑', body: 'One hundred days with God. Hallelujah!' },
  { days: 365, name: 'a full year', title: 'A full year 🎊', body: 'Every day for a year. Praise God!' },
];

export const milestoneAt = (streak: number): Milestone | undefined => MILESTONES.find((item) => item.days === streak);

export const nextMilestone = (streak: number): Milestone | undefined => MILESTONES.find((item) => item.days > streak);

/** "4 more days until one full week", a first goal before the streak starts, or null after the last one. */
export const untilNext = (streak: number): string | null => {
  const next = nextMilestone(streak);
  if (!next) return null;
  if (streak === 0) return `Your first goal: ${next.name}`;
  const left = next.days - streak;
  return `${left} more ${left === 1 ? 'day' : 'days'} until ${next.name}`;
};
