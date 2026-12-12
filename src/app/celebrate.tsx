import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { Photo } from '@/components/Photo';
import { T } from '@/components/T';
import { useStreak } from '@/lib/streak';
import { colors, motion, radius, size, space, type } from '@/theme';

const TITLE_DELAY_MS = 350;
const BODY_DELAY_MS = 550;
const ACTIONS_DELAY_MS = 750;
const COUNT_MS = 900;
const COUNT_STEPS = 24;
const RINGS = 3;
const RING_GAP_MS = 700;
const RING_GROW = 1.6;
const RING_OPACITY = 0.35;
const RING_LOOP_MS = 2400;
const ORB = 168;
const ORB_GLOW = 40;
const BIG_NUMBER = 72;
const BURST_FROM = 0.42;

/** Streaks worth a bigger moment, with what to say. */
const MILESTONES: Partial<Record<string, { title: string; body: string }>> = {
  '3': { title: '3 days in a row 🌱', body: 'A habit is starting to grow. Keep showing up.' },
  '7': { title: 'One full week 🔥', body: 'Seven days with God. That is something to celebrate.' },
  '14': { title: 'Two weeks strong 💪', body: 'Fourteen days. Prayer is becoming part of your day.' },
  '30': { title: 'A whole month 🏆', body: 'Thirty days in a row. Look how far you have come.' },
  '50': { title: '50 days 🌟', body: 'Fifty days of showing up. Keep going.' },
  '100': { title: '100 days 👑', body: 'One hundred days with God. Hallelujah!' },
  '365': { title: 'A full year 🎊', body: 'Every day for a year. Praise God!' },
};

/** Counts up from zero to `to` so the number feels earned. */
const useCountUp = (to: number): number => {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (to <= 0) return undefined;
    const started = Date.now();
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / (reduce ? 1 : COUNT_MS));
      setShown(Math.round(to * (1 - (1 - p) * (1 - p))));
      if (p >= 1) clearInterval(timer);
    }, COUNT_MS / COUNT_STEPS);
    return () => clearInterval(timer);
  }, [to, reduce]);
  return shown;
};

export default function Celebrate() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const streak = useStreak();
  const insets = useSafeAreaInsets();
  const answered = kind === 'answered';
  const milestone = answered ? undefined : MILESTONES[String(streak.current)];
  const count = useCountUp(answered ? 0 : streak.current);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const title = answered ? 'Praise God!' : (milestone?.title ?? 'Hallelujah!');
  const body = answered
    ? 'God answered. We moved this prayer to your answered list so you can look back and remember.'
    : (milestone?.body ?? `That's ${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row. Come back tomorrow to keep it going.`);

  const share = () =>
    Share.share({
      message: answered
        ? 'God answered my prayer 🙌 Praying with SayHallelujah. sayhallelujah.app'
        : `${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row with God 🔥 Praying daily with SayHallelujah. sayhallelujah.app`,
    });

  return (
    <Photo name="night" scrim="full" drift style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.center}>
          <View style={styles.orbWrap}>
            {Array.from({ length: RINGS }, (_, index) => (
              <Ring key={index} delay={index * RING_GAP_MS} />
            ))}
            <Animated.View entering={ZoomIn.duration(motion.slow)} style={styles.orb}>
              {answered ? (
                <T style={styles.orbEmoji} accessible={false}>🙌</T>
              ) : (
                <>
                  <T style={styles.number} color={colors.white} accessibilityLabel={`${streak.current} day streak`}>{count}</T>
                  <T variant="label" color={colors.white}>🔥 day streak</T>
                </>
              )}
            </Animated.View>
          </View>
          <Animated.View entering={FadeInDown.delay(TITLE_DELAY_MS).duration(motion.slow)}>
            <T variant="largeTitle" color={colors.white} center accessibilityRole="header">{title}</T>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(BODY_DELAY_MS).duration(motion.slow)}>
            <T color={colors.white} center style={styles.body}>{body}</T>
          </Animated.View>
        </View>
        <Animated.View entering={FadeInDown.delay(ACTIONS_DELAY_MS).duration(motion.slow)} style={styles.actions}>
          <Button label="Amen 🙏" variant="white" onPress={() => router.back()} />
          {milestone || answered ? <Button label="Share it" icon="share" variant="glass" onPress={share} /> : null}
        </Animated.View>
      </View>
      <Confetti fire={1} from={BURST_FROM} />
    </Photo>
  );
}

/** A soft ring of light that keeps rippling out from the middle. */
function Ring({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: RING_LOOP_MS, easing: Easing.out(Easing.quad) }), -1, false));
  }, [delay, reduce, t]);
  const style = useAnimatedStyle(() => ({
    opacity: (1 - t.value) * RING_OPACITY,
    transform: [{ scale: 1 + t.value * (RING_GROW - 1) }],
  }));
  return <Animated.View pointerEvents="none" style={[styles.ring, style]} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { flex: 1, paddingHorizontal: space.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  orbWrap: { width: ORB, height: ORB, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg },
  orb: {
    width: ORB,
    height: ORB,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glass,
    borderWidth: size.border,
    borderColor: colors.halo,
    shadowColor: colors.halo,
    shadowOpacity: 1,
    shadowRadius: ORB_GLOW,
    shadowOffset: { width: 0, height: 0 },
  },
  ring: { position: 'absolute', width: ORB, height: ORB, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.halo },
  number: { fontFamily: type.display.fontFamily, fontSize: BIG_NUMBER, lineHeight: BIG_NUMBER + space.sm },
  orbEmoji: { fontSize: BIG_NUMBER, lineHeight: BIG_NUMBER + space.lg },
  body: { maxWidth: size.tileWidth * space.xxs },
  actions: { gap: space.sm },
});
