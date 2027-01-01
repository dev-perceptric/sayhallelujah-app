import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions, type ColorValue } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { colors, motion, size } from '@/theme';

const PIECES = 16;
const EMOJI_SHARE = 0.18;
const ORIGIN_X = 0.5;
const ORIGIN_SPREAD = 0.12;
const SIDEWAYS = 0.8;
const LIFT_MIN = 0.7;
const LIFT_RANGE = 0.4;
const GRAVITY = 1.3;
const SPIN = 160;
const FLUTTER_MIN = 2;
const FLUTTER_RANGE = 4;
const SIZE_MIN = 7;
const SIZE_RANGE = 7;
const EMOJI_SIZE = 22;
const MAX_DELAY_MS = 180;
const FADE_FROM = 0.5;
const HALF = 0.5;
const WIDE = 1.8;
const EXTRA_MS = 400;

const PAPER = [colors.accent, colors.halo, colors.peach, colors.hlPink, colors.hlGreen, colors.white] as const;
const DEFAULT_EMOJIS = ['🙌', '✨', '💛', '🎉'] as const;

type Bit = {
  id: number;
  x: number;
  vx: number;
  vy: number;
  spin: number;
  flutter: number;
  size: number;
  color: ColorValue;
  emoji: string | null;
  delay: number;
};

const pickFrom = <Item,>(items: readonly Item[]): Item => items[Math.floor(Math.random() * items.length)]!;

const makeBits = (emojis: readonly string[]): Bit[] =>
  Array.from({ length: PIECES }, (_, id) => ({
    id,
    x: ORIGIN_X + (Math.random() - HALF) * ORIGIN_SPREAD,
    vx: (Math.random() - HALF) * SIDEWAYS,
    vy: -(LIFT_MIN + Math.random() * LIFT_RANGE),
    spin: (Math.random() - HALF) * SPIN,
    flutter: FLUTTER_MIN + Math.random() * FLUTTER_RANGE,
    size: SIZE_MIN + Math.random() * SIZE_RANGE,
    color: pickFrom(PAPER),
    emoji: Math.random() < EMOJI_SHARE ? pickFrom(emojis) : null,
    delay: Math.random() * MAX_DELAY_MS,
  }));

type Props = {
  /** Change this number to fire again. Zero shows nothing. */
  fire: number;
  /** Where the burst starts, as a share of the screen height. */
  from?: number;
  emojis?: readonly string[];
};

/** A little paper and emoji that lifts and drifts down. Skipped when the phone asks for less motion. */
export function Confetti({ fire, from = HALF, emojis = DEFAULT_EMOJIS }: Props) {
  const reduce = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const bits = useMemo(() => (fire > 0 ? makeBits(emojis) : []), [fire, emojis]);
  const [ended, setEnded] = useState(0);

  useEffect(() => {
    if (fire === 0) return undefined;
    const timer = setTimeout(() => setEnded(fire), motion.confetti + MAX_DELAY_MS + EXTRA_MS);
    return () => clearTimeout(timer);
  }, [fire]);

  if (reduce || fire === 0 || ended === fire) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {bits.map((bit) => (
        <Piece key={`${fire}-${bit.id}`} bit={bit} width={width} height={height} originY={from * height} />
      ))}
    </View>
  );
}

function Piece({ bit, width, height, originY }: { bit: Bit; width: number; height: number; originY: number }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.value = withDelay(bit.delay, withTiming(1, { duration: motion.confetti, easing: Easing.linear }));
  }, [t, bit.delay]);

  const style = useAnimatedStyle(() => {
    const p = t.value;
    const fade = p > FADE_FROM ? (1 - p) / (1 - FADE_FROM) : 1;
    return {
      opacity: fade,
      transform: [
        { translateX: (bit.x + bit.vx * p) * width },
        { translateY: originY + (bit.vy * p + GRAVITY * p * p) * height * HALF },
        { rotate: `${bit.spin * p}deg` },
        { scaleX: bit.emoji ? 1 : Math.cos(p * bit.flutter) },
      ],
    };
  });

  if (bit.emoji) {
    return (
      <Animated.View style={[styles.piece, style]}>
        <Text style={styles.emoji}>{bit.emoji}</Text>
      </Animated.View>
    );
  }
  return <Animated.View style={[styles.piece, { width: bit.size, height: bit.size * WIDE, backgroundColor: bit.color }, style]} />;
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', left: 0, top: 0, borderRadius: size.hairline },
  emoji: { fontSize: EMOJI_SIZE },
});
