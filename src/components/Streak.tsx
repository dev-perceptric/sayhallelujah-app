import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { fromKey, todayKey, weekOf } from '@/lib/dates';
import type { StreakInfo } from '@/lib/streak';
import { alpha, colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Breathe, Tick } from './Motion';
import { Press } from './Press';
import { T } from './T';

const FLAME_GROW = 1.14;
const FLAME_TILT = 7;
const FLAME_STEP_MS = 420;

/** The flame flickers: a small grow and a tilt one way, then the other. */
function Flame() {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withRepeat(
      withSequence(
        withTiming(1, { duration: FLAME_STEP_MS, easing: Easing.inOut(Easing.sin) }),
        withTiming(-1, { duration: FLAME_STEP_MS + FLAME_STEP_MS, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: FLAME_STEP_MS, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
      false,
    );
  }, [reduce, t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + Math.abs(t.value) * (FLAME_GROW - 1) }, { rotate: `${t.value * FLAME_TILT}deg` }],
  }));
  return (
    <Animated.View style={style}>
      <T variant="caption" accessible={false}>🔥</T>
    </Animated.View>
  );
}

export function StreakPill({ streak, onPress }: { streak: number; onPress?: () => void }) {
  return (
    <Press
      haptic
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${streak} day streak`}
      hitSlop={space.sm}
      style={styles.pill}>
      <Flame />
      <Tick variant="caption" style={styles.pillText} value={streak} />
      <T variant="caption" style={styles.pillText}>{streak === 1 ? 'day' : 'days'}</T>
    </Press>
  );
}

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function WeekRow({ streak }: { streak: StreakInfo }) {
  const today = todayKey();
  const week = weekOf(today);
  return (
    <View style={styles.week} accessibilityLabel={`This week: prayed ${week.filter((d) => streak.prayed.has(d)).length} of 7 days`}>
      {week.map((day, index) => {
        const done = streak.prayed.has(day) || streak.grace.has(day);
        const isToday = day === today;
        return (
          <Breathe
            key={day}
            active={isToday && !done}
            style={[styles.dayColumn, fromKey(day) > fromKey(today) && styles.dayFuture]}>
            <T variant="caption" color={isToday ? colors.ink : colors.muted} style={isToday && styles.dayText}>{DAY_LETTERS[index]}</T>
            <View style={[styles.day, done && styles.dayDone, isToday && !done && styles.dayToday]}>
              {done ? <Icon name="check" size={size.iconSmall} color={colors.night} weight="semibold" /> : <T variant="sub" style={styles.dayText}>{fromKey(day).getDate()}</T>}
            </View>
          </Breathe>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.peach, paddingHorizontal: space.md, minHeight: size.chip - space.sm, borderRadius: radius.pill },
  pillText: { fontFamily: fonts.sansSemibold },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayColumn: { alignItems: 'center', gap: space.xs },
  day: { width: size.day, height: size.day, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', borderWidth: size.border, borderColor: colors.line },
  dayDone: { backgroundColor: colors.sage, borderColor: colors.sage },
  dayToday: { borderColor: colors.ink },
  dayFuture: { opacity: alpha.faint },
  dayText: { fontFamily: fonts.sansSemibold },
});
