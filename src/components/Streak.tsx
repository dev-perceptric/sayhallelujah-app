import { StyleSheet, View } from 'react-native';

import { fromKey, weekOf } from '@/lib/dates';
import type { StreakInfo } from '@/lib/streak';
import { useToday } from '@/lib/useToday';
import { alpha, colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Tick } from './Motion';
import { Press } from './Press';
import { T } from './T';

export function StreakPill({ streak, onPress }: { streak: number; onPress?: () => void }) {
  return (
    <Press
      haptic
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={streak === 0 ? 'Start your streak today' : `${streak} day streak`}
      hitSlop={space.sm}
      style={styles.pill}>
      <T variant="caption" accessible={false}>{streak === 0 ? '🌱' : '🔥'}</T>
      {streak === 0 ? <T variant="caption" style={styles.pillText}>Start today</T> : (
        <>
          <Tick variant="caption" style={styles.pillText} value={streak} />
          <T variant="caption" style={styles.pillText}>{streak === 1 ? 'day' : 'days'}</T>
        </>
      )}
    </Press>
  );
}

const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

export function WeekRow({ streak }: { streak: StreakInfo }) {
  const today = useToday();
  const week = weekOf(today);
  return (
    <View style={styles.week} accessibilityLabel={`This week: prayed ${week.filter((d) => streak.prayed.has(d)).length} of 7 days`}>
      {week.map((day, index) => {
        const done = streak.prayed.has(day) || streak.grace.has(day);
        const isToday = day === today;
        return (
          <View
            key={day}
            style={[styles.dayColumn, fromKey(day) > fromKey(today) && styles.dayFuture]}>
            <T variant="caption" color={isToday ? colors.ink : colors.muted} style={isToday && styles.dayText}>{DAY_LETTERS[index]}</T>
            <View style={[styles.day, done && styles.dayDone, isToday && !done && styles.dayToday]}>
              {done ? <Icon name="check" size={size.iconSmall} color={colors.night} weight="semibold" /> : <T variant="sub" style={styles.dayText}>{fromKey(day).getDate()}</T>}
            </View>
          </View>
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
  dayDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayToday: { borderColor: colors.accent },
  dayFuture: { opacity: alpha.faint },
  dayText: { fontFamily: fonts.sansSemibold },
});
