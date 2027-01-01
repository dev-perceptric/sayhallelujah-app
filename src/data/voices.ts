import type { Voice } from '@/store/app';

/** A face and a few words for each voice. The faces are AI-made, like the voices, and show nobody real. */
export const VOICE_INFO: Record<Voice, { face: number; detail: string }> = {
  Sarah: { face: require('../../assets/voices/sarah.webp'), detail: 'Warm and gentle' },
  Brian: { face: require('../../assets/voices/brian.webp'), detail: 'Deep and calm' },
};
