import { useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle, type ColorValue } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  LayoutAnimationConfig,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, radius, size } from '@/theme';
import { T, type TProps } from './T';

const RING_GROW = 0.9;
/** A smaller grow for wide pill buttons. */
export const PILL_RING_GROW = 0.25;
const RING_START = 0.6;
const SHINE_WIDTH = 0.45;
const SHINE_PAUSE_MS = 1400;
const BREATHE_SCALE = 1.025;
const FLOAT_RISE = 70;
const FLOAT_SPREAD = 22;
const FLOAT_STAGGER_MS = 90;
const FLOAT_SIZE = 20;
const FLOAT_COUNT = 3;
const FLOAT_START = 0.6;
const FLOAT_GROW = 0.5;
const HALF = 0.5;
const ONE_AND_HALF = 1.5;

/** A ring that grows out and fades each time `trigger` changes. Sits behind a round control. */
export function PulseRing({ trigger, color = colors.sage, grow = RING_GROW, style }: { trigger: unknown; color?: ColorValue; grow?: number; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(1);
  const mounted = useRef(false);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (reduce) return;
    t.value = 0;
    t.value = withTiming(1, { duration: motion.slow, easing: Easing.out(Easing.cubic) });
  }, [trigger, reduce, t]);

  const ring = useAnimatedStyle(() => ({
    opacity: (1 - t.value) * RING_START,
    transform: [{ scale: 1 + t.value * grow }],
  }));

  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.ring, { borderColor: color }, style, ring]} />;
}

/** Text that rolls to its new value: the old one lifts away and the new one drops in. */
export function Tick({ value, ...rest }: TProps & { value: string | number }) {
  return (
    <LayoutAnimationConfig skipEntering>
      <View style={styles.tick}>
        <Animated.View key={String(value)} entering={FadeInDown.duration(motion.base)} exiting={FadeOutUp.duration(motion.fast)}>
          <T {...rest}>{value}</T>
        </Animated.View>
      </View>
    </LayoutAnimationConfig>
  );
}

/** A soft band of light that sweeps across its parent now and then. The parent should clip. */
export function Shine({ active }: { active: boolean }) {
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(-1);

  useEffect(() => {
    if (!active || reduce || width === 0) return;
    x.value = -1;
    x.value = withRepeat(
      withSequence(withTiming(1, { duration: motion.breathe, easing: Easing.inOut(Easing.quad) }), withDelay(SHINE_PAUSE_MS, withTiming(-1, { duration: 0 }))),
      -1,
      false,
    );
  }, [active, reduce, width, x]);

  const band = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * width * ONE_AND_HALF }] }));

  if (!active) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}>
      <Animated.View style={[styles.shine, { width: width * SHINE_WIDTH, left: width * (1 - SHINE_WIDTH) * HALF }, band]} />
    </View>
  );
}

/** Gently grows and shrinks its child while `active`, like breathing. */
export function Breathe({ active, children, style }: { active: boolean; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const s = useSharedValue(1);

  useEffect(() => {
    if (!active || reduce) {
      s.value = withTiming(1, { duration: motion.fast });
      return;
    }
    s.value = withRepeat(withTiming(BREATHE_SCALE, { duration: motion.breathe, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [active, reduce, s]);

  const grow = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return <Animated.View style={[style, grow]}>{children}</Animated.View>;
}

/** A few emoji that float up and fade each time `trigger` goes up. */
export function FloatUp({ trigger, emoji }: { trigger: number; emoji: string }) {
  const reduce = useReducedMotion();
  if (reduce || trigger === 0) return null;
  return (
    <View pointerEvents="none" style={styles.floatHost}>
      {Array.from({ length: FLOAT_COUNT }, (_, index) => (
        <Floater key={`${trigger}-${index}`} emoji={emoji} index={index} />
      ))}
    </View>
  );
}

function Floater({ emoji, index }: { emoji: string; index: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(index * FLOAT_STAGGER_MS, withTiming(1, { duration: motion.slow + motion.slow, easing: Easing.out(Easing.quad) }));
  }, [index, t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value < HALF ? 1 : (1 - t.value) / HALF,
    transform: [
      { translateY: -t.value * FLOAT_RISE },
      { translateX: (index - 1) * FLOAT_SPREAD * t.value },
      { scale: FLOAT_START + t.value * FLOAT_GROW },
    ],
  }));

  return (
    <Animated.View style={[styles.floater, style]}>
      <Text style={styles.floatText}>{emoji}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ring: { borderRadius: radius.pill, borderWidth: size.border },
  tick: { overflow: 'hidden' },
  shine: { position: 'absolute', top: 0, bottom: 0, backgroundImage: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)' },
  floatHost: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center' },
  floater: { position: 'absolute', top: 0 },
  floatText: { fontSize: FLOAT_SIZE },
});
