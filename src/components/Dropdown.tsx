import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type ColorValue } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, LayoutAnimationConfig, ZoomIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, motion, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { PulseRing } from './Motion';
import { Press } from './Press';
import { T } from './T';

const TURN_MS = 220;
const FADE_IN_MS = 260;
const FADE_OUT_MS = 120;
const HALF_TURN_DEG = 180;
const DAMPING = 20;

export const dropdownLayout = LinearTransition.springify().damping(DAMPING);
export const revealIn = FadeIn.duration(FADE_IN_MS);
export const revealOut = FadeOut.duration(FADE_OUT_MS);

/** A chevron that turns to point up while its section is open. */
export function Chevron({ open, color = colors.muted }: { open: boolean; color?: ColorValue }) {
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = withTiming(open ? 1 : 0, { duration: TURN_MS });
  }, [open, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * HALF_TURN_DEG}deg` }] }));
  return (
    <Animated.View style={style}>
      <Icon name="chevronDown" size={size.iconSmall} color={color} weight="semibold" />
    </Animated.View>
  );
}

type Props = {
  step: number;
  /** Shown in the badge until the step is done. */
  emoji?: string;
  title: string;
  detail: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  last?: boolean;
  children: ReactNode;
};

/** A row that opens in place to show more. Used for the steps on the Today screen. */
export function Dropdown({ step, emoji, title, detail, done, open, onToggle, last, children }: Props) {
  const toggle = () => {
    Haptics.selectionAsync();
    onToggle();
  };

  return (
    <Animated.View layout={dropdownLayout} style={[styles.item, !last && styles.line]}>
      <Press
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}. ${detail}${done ? '. Done' : ''}`}
        onPress={toggle}
        style={styles.head}>
        <View style={[styles.badge, emoji && styles.badgeEmoji, done && styles.badgeDone]}>
          <PulseRing trigger={done} />
          <LayoutAnimationConfig skipEntering>
            {done ? (
              <Animated.View entering={ZoomIn.duration(motion.base)}>
                <Icon name="check" size={size.iconSmall} color={colors.white} weight="semibold" />
              </Animated.View>
            ) : null}
          </LayoutAnimationConfig>
          {!done && emoji ? <T style={styles.emoji} accessible={false}>{emoji}</T> : null}
          {!done && !emoji ? <T variant="caption" style={styles.badgeText}>{step}</T> : null}
        </View>
        <View style={styles.flex}>
          <T variant="headline" color={done && !open ? colors.muted : colors.ink}>{title}</T>
          <T variant="sub" color={colors.muted} numberOfLines={1}>{detail}</T>
        </View>
        <Chevron open={open} />
      </Press>
      {open ? (
        <Animated.View entering={revealIn} exiting={revealOut} style={styles.body}>
          {children}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  item: { overflow: 'hidden' },
  line: { borderBottomWidth: size.hairline, borderBottomColor: colors.line },
  head: { minHeight: size.touch + space.xl, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  badge: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  badgeEmoji: { width: size.touch, height: size.touch, borderWidth: 0, backgroundColor: colors.cream },
  emoji: { fontSize: size.icon, lineHeight: size.iconLarge },
  badgeDone: { backgroundColor: colors.sage, borderColor: colors.sage },
  badgeText: { fontFamily: fonts.sansSemibold },
  body: { paddingBottom: space.lg, gap: space.md },
});
