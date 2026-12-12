import * as Haptics from 'expo-haptics';
import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { T } from './T';

const TURN_MS = 220;
const FADE_IN_MS = 260;
const FADE_OUT_MS = 120;
const HALF_TURN_DEG = 180;
const DAMPING = 20;

export const dropdownLayout = LinearTransition.springify().damping(DAMPING);

type Props = {
  step: number;
  title: string;
  detail: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  last?: boolean;
  children: ReactNode;
};

/** A row that opens in place to show more. Used for the steps on the Today screen. */
export function Dropdown({ step, title, detail, done, open, onToggle, last, children }: Props) {
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = withTiming(open ? 1 : 0, { duration: TURN_MS });
  }, [open, turn]);
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * HALF_TURN_DEG}deg` }] }));

  const toggle = () => {
    Haptics.selectionAsync();
    onToggle();
  };

  return (
    <Animated.View layout={dropdownLayout} style={[styles.item, !last && styles.line]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}. ${detail}${done ? '. Done' : ''}`}
        onPress={toggle}
        style={styles.head}>
        <View style={[styles.badge, done && styles.badgeDone]}>
          {done ? <Icon name="check" size={size.iconSmall} color={colors.white} weight="semibold" /> : <T variant="caption" style={styles.badgeText}>{step}</T>}
        </View>
        <View style={styles.flex}>
          <T variant="headline" color={done && !open ? colors.muted : colors.ink}>{title}</T>
          <T variant="sub" color={colors.muted} numberOfLines={1}>{detail}</T>
        </View>
        <Animated.View style={chevron}>
          <Icon name="chevronDown" size={size.iconSmall} color={colors.muted} weight="semibold" />
        </Animated.View>
      </Pressable>
      {open ? (
        <Animated.View entering={FadeIn.duration(FADE_IN_MS)} exiting={FadeOut.duration(FADE_OUT_MS)} style={styles.body}>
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
  badgeDone: { backgroundColor: colors.sage, borderColor: colors.sage },
  badgeText: { fontFamily: fonts.sansSemibold },
  body: { paddingBottom: space.lg, gap: space.md },
});
