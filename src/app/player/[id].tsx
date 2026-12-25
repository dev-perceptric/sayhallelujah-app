import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Linking, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Progress } from '@/components/Controls';
import { Cover } from '@/components/Cover';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { BACKGROUNDS } from '@/data/options';
import type { PhotoKey } from '@/data/photos';
import { sessionById, type Session } from '@/data/prayers';
import { BACKGROUND_LOOPS, FADE_AFTER_SECONDS } from '@/data/sounds';
import { pick } from '@/lib/pick';
import { cueIndex, READY_VOICES, trackFor, useVoice } from '@/lib/voice';
import { fadeOutBed, hideFromLockScreen, playBed, releaseBed, setBed, showOnLockScreen, startAudioSession, switchTrack } from '@/services/audio';
import { logMindfulMinutes } from '@/services/health';
import { useHasPlus } from '@/services/purchases';
import { actions, useApp, type Background } from '@/store/app';
import { alpha, colors, fonts, radius, size, space } from '@/theme';

const SECONDS_PER_MINUTE = 60;
/** iOS has 15-second skip symbols; the Material icons on Android and web only come in 10. */
const IOS_SKIP = 15;
const OTHER_SKIP = 10;
const SKIP_SECONDS = Platform.OS === 'ios' ? IOS_SKIP : OTHER_SKIP;
const PAD = 2;
/** How often the time and the highlighted line update. */
const STATUS_MS = 250;
/** Within this many seconds of the end counts as finished, since players stop a hair early. */
const END_SLACK = 0.5;
/** Keeps the line being read a little below the top of the text. */
const SCROLL_LEAD = space.huge;
/** Paintings that sit above the words, so nobody reads over a face. */
const PAINTINGS: readonly PhotoKey[] = ['storm', 'goodShepherd'];
const PAINTING_RATIO = 3 / 2;
/** How much of the screen a drawn cover or a painting gets to itself before the words begin. */
const COVER_SHARE = 0.36;
/** Height kept free for the title, the first lines and the controls, so small phones get a shorter cover. */
const WORDS_ROOM = 530;
/** How dark the cover grows as the words move up over it. */
const VEIL = 0.66;

const clock = (seconds: number) => `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${`${Math.floor(seconds % SECONDS_PER_MINUTE)}`.padStart(PAD, '0')}`;

/** The middle button's look and spoken name for each state. */
const MAIN_BUTTON = {
  done: { icon: 'check', label: 'Done' },
  playing: { icon: 'pause', label: 'Pause' },
  paused: { icon: 'play', label: 'Play' },
} as const;

const mainButtonState = (finished: boolean, playing: boolean): keyof typeof MAIN_BUTTON => {
  if (finished) return 'done';
  return playing ? 'playing' : 'paused';
};

const loopFor = (background: Background) => (background === 'None' ? null : BACKGROUND_LOOPS[background]);

/** A see-through pill on the photo that opens a menu of choices. */
function MenuPill({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} accessibilityHint="Opens a list of choices" onPress={onPress} style={styles.pill}>
      <T variant="sub" color={colors.white} style={styles.faint}>{label}</T>
      <T variant="sub" color={colors.white} style={styles.semibold}>{value}</T>
      <Icon name="chevronDown" size={size.iconSmall} color={colors.white} weight="semibold" />
    </Press>
  );
}

/** A way to reach a real person, under the prayers people open on their hardest days. */
function HelpLine() {
  return (
    <Press accessibilityRole="button" accessibilityHint="Calls 988" onPress={() => Linking.openURL('tel:988')} style={styles.help}>
      <T variant="headline" color={colors.white}>Need to talk to someone?</T>
      <T variant="sub" color={colors.white}>In the US, you can call or text 988 any time, day or night. Tap here to call. In other countries, your local emergency number can help.</T>
    </Press>
  );
}

export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = sessionById(id);
  const subscribed = useHasPlus();
  if (!session) return <Redirect href="/library" />;
  if (session.premium && !subscribed) return <Redirect href="/paywall" />;
  return <Listen session={session} />;
}

const isPainting = (session: Session) => !session.cover && PAINTINGS.includes(session.photo);

/** Drawn covers always wear their evening colors here, since the words are white. */
function Backdrop({ session, artHeight, children }: { session: Session; artHeight: number; children: ReactNode }) {
  if (session.cover) return <Cover name={session.cover} crop="tall" scheme="dark" motion="all" scrim="player" style={styles.flex}>{children}</Cover>;
  if (isPainting(session)) {
    return (
      <View style={styles.root}>
        <Photo name={session.photo} scrim="painting" style={[styles.painting, { height: artHeight }]} />
        {children}
      </View>
    );
  }
  return <Photo name={session.photo} scrim="player" style={styles.root}>{children}</Photo>;
}

function Listen({ session }: { session: Session }) {
  const insets = useSafeAreaInsets();
  const voice = useVoice();
  const background = useApp((s) => s.background);
  const track = trackFor(voice, session.id);
  // The player is made once; a voice change swaps its recording in place.
  const [firstFile] = useState(track?.file ?? null);
  const player = useAudioPlayer(firstFile, { updateInterval: STATUS_MS });
  const status = useAudioPlayerStatus(player);

  const total = status.duration > 0 ? status.duration : (track?.seconds ?? session.minutes * SECONDS_PER_MINUTE);
  const elapsed = Math.min(total, status.currentTime);
  const finished = status.isLoaded && status.duration > 0 && status.currentTime >= status.duration - END_SLACK;
  const current = track ? cueIndex(track.cues, elapsed) : 0;

  /* Start playing, show on the lock screen, and clean up when the screen closes. */
  useEffect(() => {
    startAudioSession();
    player.play();
    return () => {
      hideFromLockScreen(player);
      releaseBed();
    };
  }, [player]);

  useEffect(() => {
    showOnLockScreen(player, session.title, voice);
  }, [player, session.title, voice]);

  /* A new voice picks up at the start of the same paragraph. */
  const shownVoice = useRef(voice);
  useEffect(() => {
    if (shownVoice.current === voice || !track) return;
    const before = trackFor(shownVoice.current, session.id);
    shownVoice.current = voice;
    const index = before ? cueIndex(before.cues, player.currentTime) : 0;
    switchTrack(player, track.file, track.cues[index] ?? 0, player.playing);
  }, [voice, track, player, session.id]);

  /* The background sound follows the voice: it plays while the voice plays. */
  const loop = loopFor(background);
  useEffect(() => {
    setBed(loop, player.playing);
  }, [loop, player]);
  useEffect(() => {
    if (finished || !loop) return;
    playBed(status.playing, loop.volume);
  }, [status.playing, finished, loop]);

  /* When the voice ends: count the session once, and let the background fade away. */
  const counted = useRef(false);
  useEffect(() => {
    if (!finished || counted.current) return undefined;
    counted.current = true;
    actions.logSession(session.id, session.minutes);
    logMindfulMinutes(session.minutes);
    if (session.kind === 'prayer') actions.markStep('prayer');
    return fadeOutBed(FADE_AFTER_SECONDS[session.kind]);
  }, [finished, session]);

  /* Keep the line being read in view. */
  const scroller = useRef<ComponentRef<typeof Animated.ScrollView>>(null);
  const lineTops = useRef<number[]>([]);
  useEffect(() => {
    const top = lineTops.current[current];
    if (top !== undefined) scroller.current?.scrollTo({ y: Math.max(0, top - SCROLL_LEAD), animated: true });
  }, [current]);

  /* A drawn cover or a painting opens clear, then dims as the words scroll up over it. */
  const { width, height, fontScale } = useWindowDimensions();
  const wordsRoom = WORDS_ROOM * Math.min(Math.max(1, fontScale), size.maxText);
  const coverSpace = session.cover || isPainting(session) ? Math.max(0, Math.min(height * COVER_SHARE, height - wordsRoom) - insets.top) : 0;
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });
  const veil = useAnimatedStyle(() => ({
    opacity: coverSpace > 0 ? interpolate(scrollY.value, [0, coverSpace], [0, VEIL], 'clamp') : 0,
  }));

  const [barWidth, setBarWidth] = useState(0);
  const seek = (seconds: number) => player.seekTo(Math.max(0, Math.min(total, seconds)));
  const jumpTo = (index: number) => {
    seek(track?.cues[index] ?? 0);
    if (!status.playing) player.play();
  };
  const main = MAIN_BUTTON[mainButtonState(finished, status.playing)];
  const toggle = () => {
    if (finished) {
      router.back();
      return;
    }
    if (status.playing) player.pause();
    else player.play();
  };

  return (
    <Backdrop session={session} artHeight={Math.max(width / PAINTING_RATIO, insets.top + coverSpace + space.huge)}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil, veil]} />
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Press accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={[styles.round, styles.glass]}>
          <Icon name="chevronDown" color={colors.white} weight="semibold" />
        </Press>
        <View style={styles.flex}>
          <T variant="label" color={colors.white} center>{session.kind === 'sleep' ? 'Sleep story' : 'Guided prayer'}</T>
        </View>
        <View style={styles.round} />
      </View>

      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.flex}
        contentContainerStyle={[styles.body, { paddingTop: coverSpace + space.xl }]}>
        <T variant="title" color={colors.white}>{session.title}</T>
        <T variant="sub" color={colors.white} style={styles.faint}>
          {session.passage ? `${refLabel(session.passage)} · ` : ''}{session.minutes} min
        </T>
        {session.body.map((text, index) => (
          <Pressable
            key={`${session.id}${index}`}
            accessibilityRole="button"
            accessibilityHint="Plays from this line"
            onPress={() => jumpTo(index)}
            onLayout={(event) => {
              lineTops.current[index] = event.nativeEvent.layout.y;
            }}>
            <T variant="reading" color={colors.white} style={index === current ? undefined : styles.faint}>
              {text}
            </T>
          </Pressable>
        ))}
        {session.help ? <HelpLine /> : null}
      </Animated.ScrollView>

      <View style={[styles.controls, { paddingBottom: insets.bottom + space.lg }]}>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel="Playback position"
          accessibilityValue={{ text: `${clock(elapsed)} of ${clock(total)}` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => seek(elapsed + (event.nativeEvent.actionName === 'increment' ? SKIP_SECONDS : -SKIP_SECONDS))}
          onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
          onPress={(event) => {
            if (barWidth > 0) seek((event.nativeEvent.locationX / barWidth) * total);
          }}
          style={styles.scrub}>
          <Progress value={total > 0 ? elapsed / total : 0} light />
        </Pressable>
        <View style={styles.times}>
          <T variant="caption" color={colors.white}>{clock(elapsed)}</T>
          <T variant="caption" color={colors.white}>-{clock(total - elapsed)}</T>
        </View>
        <View style={styles.buttons}>
          <Press accessibilityRole="button" accessibilityLabel={`Back ${SKIP_SECONDS} seconds`} onPress={() => seek(elapsed - SKIP_SECONDS)} style={styles.round}>
            <Icon name="back15" color={colors.white} size={size.iconLarge} />
          </Press>
          <Press haptic accessibilityRole="button" accessibilityLabel={main.label} onPress={toggle} style={styles.play}>
            <Icon name={main.icon} size={size.iconLarge} color={colors.night} />
          </Press>
          <Press accessibilityRole="button" accessibilityLabel={`Forward ${SKIP_SECONDS} seconds`} onPress={() => seek(elapsed + SKIP_SECONDS)} style={styles.round}>
            <Icon name="forward15" color={colors.white} size={size.iconLarge} />
          </Press>
        </View>
        <View style={styles.menus}>
          <MenuPill label="Voice" value={voice} onPress={() => pick('Voice', READY_VOICES, actions.setVoice)} />
          <MenuPill label="Sound" value={background} onPress={() => pick('Background sound', BACKGROUNDS, actions.setBackground)} />
        </View>
      </View>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  scrub: { minHeight: size.touch, justifyContent: 'center', marginVertical: -space.md },
  root: { flex: 1, backgroundColor: colors.night },
  painting: { position: 'absolute', top: 0, left: 0, right: 0 },
  veil: { backgroundColor: colors.night },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg },
  round: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  glass: { backgroundColor: colors.glass },
  semibold: { fontFamily: fonts.sansSemibold },
  menus: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.touch, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.glass },
  help: { gap: space.xs, marginTop: space.lg, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.scrim },
  body: { padding: space.xl, gap: space.lg },
  faint: { opacity: alpha.faint },
  controls: { paddingHorizontal: space.xl, gap: space.md },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xxxl },
  play: { width: size.playLarge, height: size.playLarge, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
