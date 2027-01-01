import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addMonths, fromKey, monthGrid, monthName, shortDay, type DayKey } from '@/lib/dates';
import { holyDaysInMonth, nextHolyDay, type DatedHolyDay } from '@/lib/holyDays';
import type { StreakInfo } from '@/lib/streak';
import { alpha, colors, fonts, radius, size, space } from '@/theme';
import { Card } from './Controls';
import { HolyDayRow } from './HolyDays';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const PERCENT = 100;
const CELL_WIDTH = `${PERCENT / WEEKDAYS.length}%` as const;
/** How far people can look back and ahead. */
const MAX_MONTHS = 12;

/** The days you prayed, with the church's holy days marked in gold. */
export function MonthCalendar({ today, streak }: { today: DayKey; streak: StreakInfo }) {
  const [offset, setOffset] = useState(0);
  const month = addMonths(today, offset);
  const inMonth = holyDaysInMonth(month);
  const next = nextHolyDay(offset === 0 ? today : month);
  const rows: readonly DatedHolyDay[] = inMonth.length > 0 ? inMonth : next ? [next] : [];

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Turn icon="chevronLeft" label="Month before" disabled={offset <= -MAX_MONTHS} onPress={() => setOffset(offset - 1)} />
        <T variant="headline" accessibilityLiveRegion="polite">{monthName(month)} {fromKey(month).getFullYear()}</T>
        <Turn icon="chevronRight" label="Month after" disabled={offset >= MAX_MONTHS} onPress={() => setOffset(offset + 1)} />
      </View>
      <View style={styles.month}>
        {WEEKDAYS.map((day, index) => (
          <View key={`${day}${index}`} style={styles.cell}>
            <T variant="caption" color={colors.muted}>{day}</T>
          </View>
        ))}
        {monthGrid(month).map((day, index) => (day ? <Day key={day} day={day} today={today} streak={streak} holyDay={inMonth.find((item) => item.day === day)} /> : <View key={`blank${index}`} style={styles.cell} />))}
      </View>
      {rows.length > 0 ? (
        <View style={styles.holy}>
          {rows.map((item) => <HolyDayRow key={item.id} item={item} today={today} />)}
        </View>
      ) : null}
    </Card>
  );
}

function Turn({ icon, label, disabled, onPress }: { icon: 'chevronLeft' | 'chevronRight'; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Press haptic accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.turn, disabled && styles.off]}>
      <Icon name={icon} size={size.iconSmall} />
    </Press>
  );
}

function Day({ day, today, streak, holyDay }: { day: DayKey; today: DayKey; streak: StreakInfo; holyDay?: DatedHolyDay }) {
  const prayed = streak.prayed.has(day);
  const grace = streak.grace.has(day);
  const label = `${shortDay(day, today)}${prayed ? ', prayed' : ''}${grace ? ', grace day' : ''}${holyDay ? `, ${holyDay.name}` : ''}`;
  const face = (
    <>
      <View style={[styles.dot, prayed && styles.dotPrayed, grace && styles.dotGrace, day === today && styles.dotToday]}>
        <T variant="caption" color={prayed ? colors.night : day > today && !holyDay ? colors.muted : colors.ink} style={holyDay && styles.strong}>{fromKey(day).getDate()}</T>
      </View>
      <View style={[styles.gold, holyDay && styles.goldOn]} />
    </>
  );
  if (!holyDay) return <View style={styles.cell} accessible accessibilityLabel={label}>{face}</View>;
  return <Press accessibilityRole="button" accessibilityLabel={label} onPress={() => router.push(`/holy-day/${day}`)} style={styles.cell}>{face}</Press>;
}

const styles = StyleSheet.create({
  card: { paddingTop: space.sm, gap: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  turn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: alpha.faint },
  month: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: CELL_WIDTH, alignItems: 'center', justifyContent: 'center', minHeight: size.touch, gap: space.xxs },
  dot: { width: size.day - space.xs, height: size.day - space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  dotPrayed: { backgroundColor: colors.accent },
  dotGrace: { backgroundColor: colors.accentSoft },
  dotToday: { borderWidth: size.border, borderColor: colors.accent },
  strong: { fontFamily: fonts.sansSemibold },
  gold: { width: space.sm - space.xxs, height: space.sm - space.xxs, borderRadius: radius.pill },
  goldOn: { backgroundColor: colors.halo },
  holy: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: space.xs },
});
