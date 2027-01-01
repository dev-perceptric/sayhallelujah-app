import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle, type ColorValue } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LayoutAnimationConfig,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, radius, size } from '@/theme';
import { T, type TProps } from './T';

const RING_GROW = 0.35;
/** A smaller grow for wide pill buttons. */
export const PILL_RING_GROW = 0.12;
const RING_START = 0.4;
const FLOAT_RISE = 36;
const FLOAT_SIZE = 20;
const HALF = 0.5;

/** A ring that grows out and fades each time `trigger` changes. Sits behind a round control. */
export function PulseRing({ trigger, color = colors.accent, grow = RING_GROW, style }: { trigger: unknown; color?: ColorValue; grow?: number; style?: StyleProp<ViewStyle> }) {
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

/** Text that fades to its new value. */
export function Tick({ value, ...rest }: TProps & { value: string | number }) {
  return (
    <LayoutAnimationConfig skipEntering>
      <View style={styles.tick}>
        <Animated.View key={String(value)} entering={FadeIn.duration(motion.base)} exiting={FadeOut.duration(motion.fast)}>
          <T {...rest}>{value}</T>
        </Animated.View>
      </View>
    </LayoutAnimationConfig>
  );
}

/** One emoji that rises a little and fades each time `trigger` goes up. */
export function FloatUp({ trigger, emoji }: { trigger: number; emoji: string }) {
  const reduce = useReducedMotion();
  if (reduce || trigger === 0) return null;
  return (
    <View pointerEvents="none" style={styles.floatHost}>
      <Floater key={trigger} emoji={emoji} />
    </View>
  );
}

function Floater({ emoji }: { emoji: string }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: motion.slow + motion.slow, easing: Easing.out(Easing.quad) });
  }, [t]);

  const style = useAnimatedStyle(() => ({
    opacity: t.value < HALF ? 1 : (1 - t.value) / HALF,
    transform: [{ translateY: -t.value * FLOAT_RISE }],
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
  floatHost: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center' },
  floater: { position: 'absolute', top: 0 },
  floatText: { fontSize: FLOAT_SIZE },
});
