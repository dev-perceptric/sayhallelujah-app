import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

/** How often the volume steps down during a fade. */
const FADE_STEP_MS = 250;
const MS_PER_SECOND = 1000;

/** Keeps playing with the screen locked or the phone on silent, and pauses other apps' audio. */
export const startAudioSession = async (): Promise<void> => {
  try {
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
  } catch {
    // Web and older devices ignore parts of this. Playback still works in the app.
  }
};

/** Shows the title and play, pause and skip buttons on the lock screen and in Control Center. */
export const showOnLockScreen = (player: AudioPlayer, title: string, voice: string): void => {
  try {
    player.setActiveForLockScreen(true, { title, artist: `Read by ${voice}`, albumTitle: 'SayHallelujah' }, { showSeekBackward: true, showSeekForward: true });
  } catch {
    // Not supported here.
  }
};

export const hideFromLockScreen = (player: AudioPlayer): void => {
  try {
    player.clearLockScreenControls();
  } catch {
    // The player may already be released.
  }
};

/** Swaps in another voice's recording and picks up at the same paragraph. */
export const switchTrack = async (player: AudioPlayer, file: number, at: number, resume: boolean): Promise<void> => {
  player.replace(file);
  await player.seekTo(at);
  if (resume) player.play();
};

/** The looping background sound under the voice. One at a time, owned here. */
let bed: AudioPlayer | null = null;

const getBed = (): AudioPlayer => {
  bed ??= createAudioPlayer(null);
  return bed;
};

/** Loads a looping background sound at its mixing level, or stops it for None. */
export const setBed = (loop: { file: number; volume: number } | null, play: boolean): void => {
  const player = getBed();
  if (!loop) {
    player.pause();
    return;
  }
  player.replace(loop.file);
  player.loop = true;
  player.volume = loop.volume;
  if (play) player.play();
};

export const playBed = (play: boolean, volume: number): void => {
  const player = getBed();
  if (!play) {
    player.pause();
    return;
  }
  player.volume = volume;
  player.play();
};

/** Lowers the background to silence over the given time, then pauses it. Returns a cancel function. */
export const fadeOutBed = (seconds: number): (() => void) => {
  const player = getBed();
  const start = player.volume;
  const steps = Math.max(1, Math.round((seconds * MS_PER_SECOND) / FADE_STEP_MS));
  let step = 0;
  const timer = setInterval(() => {
    step += 1;
    player.volume = Math.max(0, start * (1 - step / steps));
    if (step >= steps) {
      clearInterval(timer);
      player.pause();
    }
  }, FADE_STEP_MS);
  return () => clearInterval(timer);
};

/** Stops and frees the background player when the listening screen closes. */
export const releaseBed = (): void => {
  bed?.remove();
  bed = null;
};
