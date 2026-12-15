import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle, type ColorValue } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { colors, size, type as typeScale, type TypeVariant } from '@/theme';

const START_MS = 80;
const STEP_MS = 90;
const WORD_STEP_MS = 55;
const DAMPING = 18;

const drop = (delay: number) => FadeInDown.delay(delay).springify().damping(DAMPING);

/** Sets a block down gently, one after another by `order`. Follows the system Reduce Motion setting. */
export function DropIn({ order = 0, children, style }: { order?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={drop(START_MS + order * STEP_MS)} style={style}>
      {children}
    </Animated.View>
  );
}

/** Short text that settles in word by word. Use for headlines only; long text should use DropIn. */
export function DropWords({ text, variant = 'display', color = colors.ink, order = 0 }: { text: string; variant?: TypeVariant; color?: ColorValue; order?: number }) {
  const words = text.split(' ');
  const start = START_MS + order * STEP_MS;
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={text}>
      {words.map((word, index) => (
        <Animated.Text
          key={`${word}-${index}`}
          entering={drop(start + index * WORD_STEP_MS)}
          importantForAccessibility="no"
          maxFontSizeMultiplier={size.maxText}
          style={[typeScale[variant], { color }]}>
          {index < words.length - 1 ? `${word} ` : word}
        </Animated.Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap' } });
