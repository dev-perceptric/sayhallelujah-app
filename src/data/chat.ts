import type { PhotoKey } from './photos';
import type { Topic } from './verses';

/** Shown before anyone types, so people see what an answer looks like. */
export const SAMPLE = {
  question: "I can't stop worrying about tomorrow.",
  answer: `That's a heavy thing to carry around all day. Jesus spoke to this exact worry:

[[Matthew 6:34]]

You only have today to live today. Try naming one worry to God right now, out loud or in a whisper.`,
} as const;

/** One way to start for each topic people pick during setup. */
export const STARTERS: Record<Topic, { question: string; photo: PhotoKey }> = {
  Anxiety: { question: 'What does the Bible say when I feel anxious?', photo: 'waves' },
  Family: { question: 'How do I love a family member who hurt me?', photo: 'hill' },
  Health: { question: 'Where is God when I am sick?', photo: 'candle' },
  Money: { question: "I'm worried about money. What does the Bible say?", photo: 'coffee' },
  Grief: { question: 'I miss someone who died. Is there comfort for me?', photo: 'bench' },
  Work: { question: 'How do I honor God at a job I find hard?', photo: 'window' },
  Relationships: { question: 'How do I know when to forgive?', photo: 'walk' },
  Thankfulness: { question: 'How can I be thankful on a hard day?', photo: 'rose' },
  Purpose: { question: "How do I find out what I'm here for?", photo: 'path' },
  Sleep: { question: "What can I pray when I can't sleep?", photo: 'nightLake' },
};

/** Fills the empty spots when someone picked only a few topics, or none. */
export const DEFAULT_TOPICS: readonly Topic[] = ['Anxiety', 'Purpose', 'Thankfulness', 'Sleep'];

/** Calm places to show above a verse. None show people, so the photo never seems to say who the verse is about. */
export const VERSE_PHOTOS: readonly PhotoKey[] = ['meadow', 'dusk', 'path', 'lake', 'waves', 'pines', 'ocean', 'rose'];
