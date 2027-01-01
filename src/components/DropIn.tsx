import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, motion, type TypeVariant } from '@/theme';
import { T } from './T';

const STEP_MS = 35;
/** Blocks further down the page all appear together, so nobody waits for them. */
const MAX_STEPS = 4;

const fade = (order: number) => FadeIn.delay(Math.min(order, MAX_STEPS) * STEP_MS).duration(motion.base);

/** Fades a block in where it sits, a moment after the one before it. Follows the system Reduce Motion setting. */
export function DropIn({ order = 0, children, style }: { order?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={fade(order)} style={style}>
      {children}
    </Animated.View>
  );
}

/** A headline that fades in as one piece. */
export function DropWords({ text, variant = 'display', color = colors.ink, order = 0 }: { text: string; variant?: TypeVariant; color?: ColorValue; order?: number }) {
  return (
    <DropIn order={order}>
      <T variant={variant} color={color} accessibilityRole="header">{text}</T>
    </DropIn>
  );
}
