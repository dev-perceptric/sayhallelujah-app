import { Pressable, StyleSheet, View } from 'react-native';

import { fromKey, todayKey, weekOf } from '@/lib/dates';
import type { StreakInfo } from '@/lib/streak';
import { alpha, colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { T } from './T';

export function StreakPill({ streak, onPress }: { streak: number; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${streak} day streak`}
      hitSlop={space.sm}
      style={styles.pill}>
      <Icon name="sparkle" size={size.iconSmall} color={colors.sageText} weight="semibold" />
      <T variant="caption" style={styles.pillText}>{streak} {streak === 1 ? 'day' : 'days'}</T>
    </Pressable>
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
          <View
            key={day}
            style={[styles.day, done && styles.dayDone, isToday && !done && styles.dayToday, fromKey(day) > fromKey(today) && styles.dayFuture]}>
            <T variant="caption" color={done ? colors.white : colors.ink} style={styles.dayText}>
              {DAY_LETTERS[index]}
            </T>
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
  day: { width: size.day, height: size.day, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: size.hairline, borderColor: colors.line },
  dayDone: { backgroundColor: colors.ink, borderColor: colors.ink },
  dayToday: { backgroundColor: colors.sage, borderColor: colors.sage },
  dayFuture: { opacity: alpha.faint },
  dayText: { fontFamily: fonts.sansSemibold },
});
