import * as Speech from 'expo-speech';

/** English voices the phone has, best first: "Enhanced" voices sound much more natural on iPhone. */
let bestVoice: Promise<string | undefined> | null = null;

/** Some browsers never finish listing voices; after this long, reading starts with the default voice. */
const VOICE_WAIT_MS = 1500;
const giveUpAfter = (ms: number): Promise<undefined> => new Promise((resolve) => setTimeout(() => resolve(undefined), ms));

const chooseVoice = async (): Promise<string | undefined> => {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const english = voices.filter((voice) => voice.language.startsWith('en-US') || voice.language.startsWith('en-GB'));
    const enhanced = english.find((voice) => voice.quality === Speech.VoiceQuality.Enhanced);
    return (enhanced ?? english[0])?.identifier;
  } catch {
    return undefined;
  }
};

export const readingVoice = (): Promise<string | undefined> => {
  bestVoice ??= Promise.race([chooseVoice(), giveUpAfter(VOICE_WAIT_MS)]);
  return bestVoice;
};

/** Reads one verse aloud and calls onDone when it finishes on its own (not when stopped). */
export const speakVerse = async (text: string, rate: number, onDone: () => void): Promise<void> => {
  const voice = await readingVoice();
  Speech.speak(text, { language: 'en-US', voice, rate, onDone });
};

export const stopReading = (): void => {
  Speech.stop();
};
