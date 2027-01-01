import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Linking, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { PianoButton } from '@/components/PianoButton';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel, type PassageRef } from '@/data/books';
import { CALM_VERSES } from '@/data/verses';
import { useApp } from '@/store/app';
import { colors, motion, radius, size, space } from '@/theme';

/** Breathing out for longer than you breathe in is what helps the body settle. */
const IN_MS = 4000;
const OUT_MS = 6000;
const BREATHS_PER_VERSE = 2;
/** After about a minute, offers a prayer or a way out. The circle keeps going. */
const BREATHS_BEFORE_NEXT = 6;
const SMALLEST = 0.55;
const DIMMEST = 0.45;
const GLOW = 1.28;

/** A circle that grows as you breathe in and shrinks as you breathe out. With Reduce Motion on, it brightens and dims instead. */
function Breath({ breathingIn }: { breathingIn: boolean }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withTiming(breathingIn ? 1 : 0, { duration: breathingIn ? IN_MS : OUT_MS, easing: Easing.inOut(Easing.sin) });
  }, [breathingIn, t]);

  const circle = useAnimatedStyle(() =>
    reduce ? { opacity: interpolate(t.value, [0, 1], [DIMMEST, 1]) } : { transform: [{ scale: interpolate(t.value, [0, 1], [SMALLEST, 1]) }] },
  );
  const glow = useAnimatedStyle(() =>
    reduce ? { opacity: 0 } : { opacity: t.value, transform: [{ scale: interpolate(t.value, [0, 1], [SMALLEST, GLOW]) }] },
  );

  return (
    <View style={styles.breath}>
      <Animated.View style={[styles.circle, styles.glow, glow]} />
      <Animated.View style={[styles.circle, circle]} />
      <Animated.View key={String(breathingIn)} entering={FadeIn.duration(motion.slow)}>
        <T variant="title" color={colors.white} center>{breathingIn ? 'Breathe in' : 'Breathe out'}</T>
      </Animated.View>
    </View>
  );
}

function CalmVerse({ passage }: { passage: PassageRef }) {
  const version = useApp((s) => s.version);
  const { data } = usePassage(version, passage);
  return (
    <View style={styles.verse}>
      {data ? (
        <Animated.View key={refLabel(passage)} entering={FadeIn.duration(motion.slow)} style={styles.verseText}>
          <T variant="quote" color={colors.white} center>{passageText(data)}</T>
          <T variant="sub" color={colors.white} center>{refLabel(passage)}</T>
        </Animated.View>
      ) : null}
    </View>
  );
}

const leave = () => (router.canGoBack() ? router.back() : router.replace('/today'));

/** Calm me now: starts at once, with nothing to choose or read first. */
export default function Calm() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  // Counts half breaths: even is in, odd is out.
  const [half, setHalf] = useState(0);
  const breathingIn = half % 2 === 0;
  const breaths = Math.floor(half / 2);
  const passage = CALM_VERSES[Math.floor(breaths / BREATHS_PER_VERSE) % CALM_VERSES.length]!;

  useEffect(() => {
    // A soft tap marks each change, so you can close your eyes.
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    AccessibilityInfo.announceForAccessibility(breathingIn ? 'Breathe in' : 'Breathe out');
    const timer = setTimeout(() => setHalf((count) => count + 1), breathingIn ? IN_MS : OUT_MS);
    return () => clearTimeout(timer);
  }, [half, breathingIn]);

  return (
    <Photo name="nightLake" scrim="player" drift style={styles.root}>
      <View style={[styles.top, { paddingTop: insets.top + space.sm }]}>
        <Press accessibilityRole="button" accessibilityLabel="Close" onPress={leave} style={styles.round}>
          <Icon name="close" color={colors.white} />
        </Press>
        <PianoButton />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.lg }]} showsVerticalScrollIndicator={false} alwaysBounceVertical={false}>
        <View style={styles.middle}>
          <Breath breathingIn={breathingIn} />
          <CalmVerse passage={passage} />
        </View>
        <View style={styles.bottom}>
          {breaths >= BREATHS_BEFORE_NEXT ? (
            <Animated.View entering={FadeIn.duration(motion.slow)} style={styles.next}>
              <Button label="Hear a one-minute prayer" icon="hands" variant="white" onPress={() => router.replace('/player/now-panic')} />
              <Button label="I feel calmer" variant="glass" onPress={leave} />
            </Animated.View>
          ) : (
            <T variant="callout" color={colors.white} center>Follow the circle. This feeling will pass.</T>
          )}
          <Press accessibilityRole="button" accessibilityHint="Calls 988" onPress={() => Linking.openURL('tel:988')} style={styles.help}>
            <T variant="sub" color={colors.white} center>Need to talk to someone? In the US, call or text 988 any time. For chest pain or danger, call 911 or your local emergency number.</T>
          </Press>
        </View>
      </ScrollView>
    </Photo>
  );
}

const CIRCLE = 220;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg },
  round: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.tag, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, paddingHorizontal: space.xl, gap: space.lg },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  breath: { width: CIRCLE * GLOW, height: CIRCLE * GLOW, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: CIRCLE, height: CIRCLE, borderRadius: radius.pill, backgroundColor: colors.glass, borderWidth: size.border, borderColor: colors.accent },
  glow: { borderColor: 'transparent' },
  verse: { minHeight: size.verseMin, justifyContent: 'center' },
  verseText: { gap: space.sm },
  bottom: { gap: space.md },
  next: { gap: space.sm },
  help: { minHeight: size.touch, justifyContent: 'center' },
});
