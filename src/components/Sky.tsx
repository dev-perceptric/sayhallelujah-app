import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, motion, radius, sky as skyTokens } from '@/theme';

const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;

const BREATHE_LOW = 0.75;

const MOTES = 9;
const MOTE_MIN = 3;
const MOTE_RANGE = 6;
const MOTE_RISE = 0.7;
const MOTE_SWAY = 18;
const MOTE_MIN_MS = 9000;
const MOTE_RANGE_MS = 8000;
const MOTE_MAX_DELAY_MS = 6000;
const MOTE_PEAK = 0.7;
const MOTE_EDGE = 0.15;
const HALF = 0.5;
const TWO = 2;
const PERCENT = 100;
const FULL_TURN = Math.PI * TWO;
const GLOW = 8;
const SPREAD = 2;

/** The hour as a decimal, updated each minute. */
export const useHour = (): number => {
  const read = () => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / MINUTES_PER_HOUR;
  };
  const [hour, setHour] = useState(read);
  useEffect(() => {
    const timer = setInterval(() => setHour(read()), MINUTE_MS);
    return () => clearInterval(timer);
  }, []);
  return hour;
};

/** A color wash over a photo that follows the sky: pink at dawn, gold at noon, violet at dusk, blue at night. */
export function SkyTint() {
  const reduce = useReducedMotion();
  const hour = useHour();
  const sky = useSharedValue(hour);
  const breathe = useSharedValue(1);

  useEffect(() => {
    sky.value = withTiming(hour, { duration: motion.slow });
  }, [hour, sky]);

  useEffect(() => {
    if (reduce) return;
    breathe.value = withRepeat(withTiming(BREATHE_LOW, { duration: motion.drift / TWO, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breathe, reduce]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(sky.value, skyTokens.hours, skyTokens.colors),
    opacity: breathe.value,
  }));

  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]} />;
}

type Mote = { id: number; x: number; size: number; duration: number; delay: number; sway: number };

const makeMotes = (): Mote[] =>
  Array.from({ length: MOTES }, (_, id) => ({
    id,
    x: Math.random(),
    size: MOTE_MIN + Math.random() * MOTE_RANGE,
    duration: MOTE_MIN_MS + Math.random() * MOTE_RANGE_MS,
    delay: Math.random() * MOTE_MAX_DELAY_MS,
    sway: (Math.random() - HALF) * MOTE_SWAY,
  }));

/** Specks of light that float up through a photo, like dust in a sunbeam. */
export function Motes({ height }: { height: number }) {
  const reduce = useReducedMotion();
  const [motes] = useState(makeMotes);
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {motes.map((mote) => (
        <Speck key={mote.id} mote={mote} height={height} />
      ))}
    </View>
  );
}

function Speck({ mote, height }: { mote: Mote; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(mote.delay, withRepeat(withTiming(1, { duration: mote.duration, easing: Easing.linear }), -1, false));
  }, [t, mote.delay, mote.duration]);

  const style = useAnimatedStyle(() => {
    const p = t.value;
    const fadeIn = Math.min(1, p / MOTE_EDGE);
    const fadeOut = Math.min(1, (1 - p) / MOTE_EDGE);
    return {
      opacity: Math.min(fadeIn, fadeOut) * MOTE_PEAK,
      transform: [{ translateY: height * (1 - p * MOTE_RISE) }, { translateX: Math.sin(p * FULL_TURN) * mote.sway }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.mote,
        { left: `${mote.x * PERCENT}%`, width: mote.size, height: mote.size },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  mote: { position: 'absolute', top: 0, borderRadius: radius.pill, backgroundColor: colors.moteCore, boxShadow: `0 0 ${GLOW}px ${SPREAD}px ${colors.moteGlow}` },
});
