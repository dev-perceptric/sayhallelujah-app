import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePassage } from '@/bible/queries';
import { Progress } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { BACKGROUNDS, VOICES } from '@/data/options';
import { sessionById } from '@/data/prayers';
import { logMindfulMinutes } from '@/services/health';
import { pick } from '@/lib/pick';
import { useHasPlus } from '@/services/purchases';
import { actions, useApp } from '@/store/app';
import { alpha, colors, fonts, radius, size, space } from '@/theme';

const SECONDS_PER_MINUTE = 60;
/** iOS has 15-second skip symbols; the Material icons on Android and web only come in 10. */
const IOS_SKIP = 15;
const OTHER_SKIP = 10;
const SKIP_SECONDS = Platform.OS === 'ios' ? IOS_SKIP : OTHER_SKIP;
const TICK_MS = 1000;
const PAD = 2;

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

const clock = (seconds: number) => `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${`${Math.floor(seconds % SECONDS_PER_MINUTE)}`.padStart(PAD, '0')}`;

export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const session = sessionById(id);
  const insets = useSafeAreaInsets();
  const version = useApp((s) => s.version);
  const voice = useApp((s) => s.voice);
  const background = useApp((s) => s.background);
  const subscribed = useHasPlus();
  const { data: passage } = usePassage(version, session?.passage);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);
  const counted = useRef(false);

  const total = (session?.minutes ?? 1) * SECONDS_PER_MINUTE;
  const finished = elapsed >= total;

  useEffect(() => {
    if (!playing || finished) return undefined;
    const timer = setInterval(() => setElapsed((value) => Math.min(total, value + 1)), TICK_MS);
    return () => clearInterval(timer);
  }, [playing, finished, total]);

  useEffect(() => {
    if (!finished || counted.current || !session) return;
    counted.current = true;
    actions.logSession(session.id, session.minutes);
    logMindfulMinutes(session.minutes);
    if (session.kind === 'prayer') actions.markStep('prayer');
  }, [finished, session]);

  if (!session) return <Redirect href="/library" />;
  if (session.premium && !subscribed) return <Redirect href="/paywall" />;

  const paragraphs = session.body ?? (passage ?? []).map((verse) => verse.text);
  const current = Math.min(paragraphs.length - 1, Math.floor((elapsed / total) * paragraphs.length));
  const skip = (seconds: number) => setElapsed((value) => Math.max(0, Math.min(total, value + seconds)));

  return (
    <Photo name={session.photo} scrim="full" style={styles.root}>
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Press accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={[styles.round, styles.glass]}>
          <Icon name="chevronDown" color={colors.white} weight="semibold" />
        </Press>
        <View style={styles.flex}>
          <T variant="label" color={colors.white} center>{session.kind === 'sleep' ? 'Sleep story' : 'Guided prayer'}</T>
        </View>
        <View style={styles.round} />
      </View>

      <ScrollView style={styles.flex} contentContainerStyle={styles.body}>
        <T variant="title" color={colors.white}>{session.title}</T>
        <T variant="sub" color={colors.white} style={styles.faint}>
          {session.passage ? `${refLabel(session.passage)} · ` : ''}{session.minutes} min
        </T>
        {paragraphs.map((text, index) => (
          <T key={`${session.id}${index}`} variant="reading" color={colors.white} style={index === current ? undefined : styles.faint}>
            {text}
          </T>
        ))}
        <T variant="caption" color={colors.white} style={styles.faint}>
          Read along for now. Spoken voices and background sounds arrive in the next update.
        </T>
      </ScrollView>

      <View style={[styles.controls, { paddingBottom: insets.bottom + space.lg }]}>
        <Progress value={elapsed / total} light />
        <View style={styles.times}>
          <T variant="caption" color={colors.white}>{clock(elapsed)}</T>
          <T variant="caption" color={colors.white}>-{clock(total - elapsed)}</T>
        </View>
        <View style={styles.buttons}>
          <Press accessibilityRole="button" accessibilityLabel={`Back ${SKIP_SECONDS} seconds`} onPress={() => skip(-SKIP_SECONDS)} style={styles.round}>
            <Icon name="back15" color={colors.white} size={size.iconLarge} />
          </Press>
          {finished ? (
            <Press haptic accessibilityRole="button" accessibilityLabel="Done" onPress={() => router.back()} style={styles.play}>
              <Icon name="check" size={size.iconLarge} />
            </Press>
          ) : (
            <Press haptic accessibilityRole="button" accessibilityLabel={playing ? 'Pause' : 'Play'} onPress={() => setPlaying((value) => !value)} style={styles.play}>
              <Icon name={playing ? 'pause' : 'play'} size={size.iconLarge} />
            </Press>
          )}
          <Press accessibilityRole="button" accessibilityLabel={`Forward ${SKIP_SECONDS} seconds`} onPress={() => skip(SKIP_SECONDS)} style={styles.round}>
            <Icon name="forward15" color={colors.white} size={size.iconLarge} />
          </Press>
        </View>
        <View style={styles.menus}>
          <MenuPill label="Voice" value={voice} onPress={() => pick('Voice', VOICES, actions.setVoice)} />
          <MenuPill label="Sound" value={background} onPress={() => pick('Background sound', BACKGROUNDS, actions.setBackground)} />
        </View>
      </View>
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.lg },
  round: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  glass: { backgroundColor: colors.glass },
  semibold: { fontFamily: fonts.sansSemibold },
  menus: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.touch, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: colors.glass },
  body: { padding: space.xl, gap: space.lg },
  faint: { opacity: alpha.faint },
  controls: { paddingHorizontal: space.xl, gap: space.md },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xxxl },
  play: { width: size.playLarge, height: size.playLarge, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
