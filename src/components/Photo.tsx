import { Image } from 'expo-image';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { photos, type PhotoKey } from '@/data/photos';
import { motion } from '@/theme';

type Scrim = 'none' | 'card' | 'bottom' | 'full' | 'left' | 'hero' | 'verse' | 'player';

const SCRIMS: Record<Scrim, string | undefined> = {
  none: undefined,
  // A step card: darkest under the words, and dark enough for the arrow on the right.
  card: 'linear-gradient(90deg, rgba(29,26,16,0.88) 0%, rgba(29,26,16,0.72) 45%, rgba(29,26,16,0.26) 100%)',
  bottom: 'linear-gradient(180deg, rgba(29,26,16,0.05) 30%, rgba(29,26,16,0.62) 100%)',
  full: 'linear-gradient(180deg, rgba(29,26,16,0.35) 0%, rgba(29,26,16,0.45) 50%, rgba(29,26,16,0.7) 100%)',
  left: 'linear-gradient(90deg, rgba(29,26,16,0.62) 0%, rgba(29,26,16,0.15) 100%)',
  verse: 'linear-gradient(180deg, rgba(29,26,16,0.34) 0%, rgba(29,26,16,0.1) 28%, rgba(29,26,16,0.5) 62%, rgba(29,26,16,0.82) 100%)',
  hero: 'linear-gradient(180deg, rgba(29,26,16,0.4) 0%, rgba(29,26,16,0) 22%, rgba(29,26,16,0.05) 45%, rgba(29,26,16,0.68) 100%)',
  // Darker than `full`, so the prayer stays easy to read over a pale photo.
  player: 'linear-gradient(180deg, rgba(29,26,16,0.62) 0%, rgba(29,26,16,0.66) 60%, rgba(29,26,16,0.8) 100%)',
};

/** Slow zoom and pan, like a camera moving over a still photo. */
const DRIFT_SCALE = 0.04;
const DRIFT_PAN = 6;
/** How far the photo lags behind when the page scrolls. */
const PARALLAX = 0.45;
const PULL_RANGE = 300;
const PULL_GROW = 1;
const PULL_SHIFT = 0.5;

/** How far down a cropped photo starts. */
const FACE_POSITION = { top: '33%', left: '50%' } as const;

type Props = {
  name: PhotoKey;
  scrim?: Scrim;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Describe the photo when it carries meaning; leave out for decoration. */
  label?: string;
  /** Slowly zooms and pans the photo. */
  drift?: boolean;
  /** The page's scroll offset. The photo lags on scroll and grows when pulled down. */
  scrollY?: SharedValue<number>;
  /** Drawn between the photo and the scrim, such as a color wash. */
  overlay?: ReactNode;
  /** Crops toward the upper part of the photo, where faces usually are. */
  faces?: boolean;
};

/** The photo on its own layer, so only photos that move carry the cost of animation. */
function MovingImage({ name, drift, scrollY }: Pick<Props, 'name' | 'drift' | 'scrollY'>) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);

  useEffect(() => {
    if (!drift || reduce) return;
    t.value = withRepeat(withTiming(1, { duration: motion.drift, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [drift, reduce, t]);

  const moving = useAnimatedStyle(() => {
    const y = scrollY?.value ?? 0;
    const pull = y < 0 ? interpolate(-y, [0, PULL_RANGE], [0, PULL_GROW]) : 0;
    return {
      transform: [
        { translateY: y > 0 ? y * PARALLAX : y * PULL_SHIFT },
        { translateX: t.value * DRIFT_PAN },
        { scale: 1 + t.value * DRIFT_SCALE + pull },
      ],
    };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, moving]}>
      <Image source={photos[name]} style={StyleSheet.absoluteFill} contentFit="cover" transition={motion.base} />
    </Animated.View>
  );
}

export function Photo({ name, scrim = 'none', radius = 0, style, children, label, drift, scrollY, overlay, faces }: Props) {
  const gradient = SCRIMS[scrim];
  return (
    <View style={[styles.wrap, { borderRadius: radius }, style]} accessible={Boolean(label)} accessibilityLabel={label} accessibilityRole={label ? 'image' : undefined}>
      {drift || scrollY ? (
        <MovingImage name={name} drift={drift} scrollY={scrollY} />
      ) : (
        <Image source={photos[name]} style={[StyleSheet.absoluteFill, faces && styles.faces]} contentFit="cover" contentPosition={faces ? FACE_POSITION : undefined} transition={motion.fast} />
      )}
      {overlay}
      {gradient ? <View style={[StyleSheet.absoluteFill, { backgroundImage: gradient }]} pointerEvents="none" /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  /** Wider than the card, so a face in the middle moves right, clear of the words. */
  faces: { right: undefined, width: '130%' }, wrap: { overflow: 'hidden' } });
