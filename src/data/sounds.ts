/* eslint-disable ts-patterns/no-magic-numbers -- mixing levels for each loop, tuned by ear against the voice tracks */
import type { Background } from '@/store/app';

/** Looping background sounds under the voice. Made by scripts/make-loops.sh. */
export const BACKGROUND_LOOPS: Record<Exclude<Background, 'None'>, { file: number; volume: number }> = {
  Piano: { file: require('../../assets/audio/bg/piano.m4a'), volume: 0.35 },
  Rain: { file: require('../../assets/audio/bg/rain.m4a'), volume: 0.45 },
  Choir: { file: require('../../assets/audio/bg/choir.m4a'), volume: 0.3 },
};

/** After the voice ends, the background fades out: quickly after a prayer, slowly after a sleep story. */
export const FADE_AFTER_SECONDS = { prayer: 6, reflection: 6, sleep: 90 } as const;
