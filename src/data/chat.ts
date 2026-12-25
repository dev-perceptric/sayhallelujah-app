import type { Topic } from './verses';

/** Shown before anyone types, so people see what an answer looks like. */
export const SAMPLE = {
  question: "I can't stop worrying about tomorrow.",
  answer: `That's a heavy thing to carry around all day. Jesus spoke to this exact worry:

[[Matthew 6:34]]

You only have today to live today. Paul says what to do with the rest:

[[Philippians 4:6-7]]

Try naming one worry to God right now, out loud or in a whisper.`,
} as const;

/** One way to start for each topic people pick during setup. */
export const STARTERS: Record<Topic, string> = {
  Anxiety: 'What does the Bible say when I feel anxious?',
  Family: 'How do I love a family member who hurt me?',
  Health: 'Where is God when I am sick?',
  Money: "I'm worried about money. What does the Bible say?",
  Grief: 'I miss someone who died. Is there comfort for me?',
  Work: 'How do I honor God at a job I find hard?',
  Relationships: 'How do I know when to forgive?',
  Thankfulness: 'How can I be thankful on a hard day?',
  Purpose: "How do I find out what I'm here for?",
  Sleep: "What can I pray when I can't sleep?",
};

/** Used when someone skipped picking topics. */
export const DEFAULT_STARTERS: readonly string[] = [STARTERS.Anxiety, STARTERS.Purpose, 'How can I make my faith stronger?'];
