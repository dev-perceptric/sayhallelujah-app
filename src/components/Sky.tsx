import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { motion, sky as skyTokens } from '@/theme';

const MINUTE_MS = 60_000;
const MINUTES_PER_HOUR = 60;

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
  const hour = useHour();
  const sky = useSharedValue(hour);

  useEffect(() => {
    sky.value = withTiming(hour, { duration: motion.slow });
  }, [hour, sky]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(sky.value, skyTokens.hours, skyTokens.colors),
  }));

  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]} />;
}
