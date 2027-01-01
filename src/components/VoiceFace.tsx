import { Image } from 'expo-image';

import { VOICE_INFO } from '@/data/voices';
import type { Voice } from '@/store/app';
import { radius } from '@/theme';

/** The round portrait for a voice. Always shown next to the name, so screen readers skip it. */
export function VoiceFace({ voice, width }: { voice: Voice; width: number }) {
  return <Image source={VOICE_INFO[voice].face} style={{ width, height: width, borderRadius: radius.pill }} contentFit="cover" accessible={false} />;
}
