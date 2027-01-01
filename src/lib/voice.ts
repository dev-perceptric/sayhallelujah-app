import { VOICE_TRACKS, type Track } from '@/data/audio';
import { READER_TRACKS } from '@/data/psalms';
import { VOICES } from '@/data/options';
import { useApp, type Voice } from '@/store/app';

/** Voices whose recordings are all in the app. A voice still being recorded stays hidden. */
export const READY_VOICES: readonly Voice[] = VOICES.filter((voice) => VOICE_TRACKS[voice]);

const FALLBACK: Voice = READY_VOICES[0] ?? 'Sarah';

/** The chosen voice, or the first ready one if the chosen voice is not recorded yet. */
export const useVoice = (): Voice => {
  const chosen = useApp((s) => s.voice);
  return READY_VOICES.includes(chosen) ? chosen : FALLBACK;
};

export const trackFor = (voice: Voice, sessionId: string): Track | undefined => READER_TRACKS[sessionId] ?? VOICE_TRACKS[voice]?.[sessionId];

/** Index of the paragraph being read at this point in the track. */
export const cueIndex = (cues: readonly number[], seconds: number): number => {
  const next = cues.findIndex((start) => start > seconds);
  if (next === -1) return Math.max(0, cues.length - 1);
  return Math.max(0, next - 1);
};
