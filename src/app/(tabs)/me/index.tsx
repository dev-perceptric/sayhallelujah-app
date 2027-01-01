import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Card, Progress, Screen, SectionHeader } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { fromKey, monthGrid, monthName, shortDay } from '@/lib/dates';
import { nextMilestone, untilNext } from '@/lib/milestones';
import { useStreak } from '@/lib/streak';
import { useToday } from '@/lib/useToday';
import { useAccount } from '@/services/account';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const DAYS_PER_WEEK = WEEKDAYS.length;
const PERCENT = 100;
const CELL_WIDTH = `${PERCENT / DAYS_PER_WEEK}%` as const;
const JOURNAL_PREVIEW = 2;

function Stat({ value, label, last }: { value: string; label: string; last?: boolean }) {
  return (
    <View style={[styles.stat, !last && styles.statLine]} accessible accessibilityLabel={`${label}: ${value}`}>
      <T variant="title3">{value}</T>
      <T variant="caption" color={colors.muted}>{label}</T>
    </View>
  );
}

export default function Me() {
  const today = useToday();
  const streak = useStreak();
  const next = nextMilestone(streak.current);
  const minutes = useApp((s) => s.minutesPrayed);
  const prayedFor = useApp((s) => s.prayedFor.length);
  const gratitude = useApp((s) => s.gratitude);
  const grid = monthGrid(today);
  const account = useAccount();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Press accessibilityRole="button" accessibilityLabel="Settings" onPress={() => router.push('/me/settings')} style={styles.headerBtn}>
              <Icon name="gear" />
            </Press>
          ),
        }}
      />
      <Screen>
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <T style={styles.heroEmoji} accessible={false}>{streak.current === 0 ? '🌱' : '🔥'}</T>
            <View style={styles.flex}>
              <T variant="title">{streak.current === 0 ? 'Start today' : `${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row`}</T>
              <T variant="sub" color={colors.muted}>{untilNext(streak.current) ?? 'Every day for a year and more. Praise God!'}</T>
            </View>
          </View>
          {next ? <Progress value={streak.current / next.days} /> : null}
          <View style={styles.graceRow}>
            <Icon name="heart" size={size.iconSmall} color={colors.sageText} />
            <T variant="caption" color={colors.muted} style={styles.flex}>
              {streak.graceLeft === 0 ? 'Both grace days are used this month. New ones come next month.' : `${streak.graceLeft} grace ${streak.graceLeft === 1 ? 'day' : 'days'} left this month. If you miss a day, one covers it.`}
            </T>
          </View>
        </Card>

        <View style={styles.stats}>
          <Stat value={`${streak.longest}`} label="Longest streak" />
          <Stat value={`${minutes}`} label="Minutes prayed" />
          <Stat value={`${prayedFor}`} label="Prayed for" last />
        </View>

        {account.ready && !account.saved ? (
          <Card onPress={() => router.push('/account')} label="Save your account" style={styles.save}>
            <T style={styles.saveEmoji} accessible={false}>💛</T>
            <View style={styles.flex}>
              <T variant="headline">Save your account</T>
              <T variant="sub" color={colors.muted}>Keep your streak, journal and prayers if you change phones.</T>
            </View>
            <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
          </Card>
        ) : null}
        <SectionHeader title={monthName(today)} action="Weekly recap" onAction={() => router.push('/recap')} />
        <Card>
          <View style={styles.month}>
            {WEEKDAYS.map((day, index) => (
              <View key={`${day}${index}`} style={styles.cell}>
                <T variant="caption" color={colors.muted}>{day}</T>
              </View>
            ))}
            {grid.map((day, index) => {
              if (!day) return <View key={`blank${index}`} style={styles.cell} />;
              const prayed = streak.prayed.has(day);
              const grace = streak.grace.has(day);
              const label = `${shortDay(day, today)}${prayed ? ', prayed' : ''}${grace ? ', grace day' : ''}`;
              return (
                <View key={day} style={styles.cell} accessible accessibilityLabel={label}>
                  <View style={[styles.dot, prayed && styles.dotPrayed, grace && styles.dotGrace, day === today && styles.dotToday]}>
                    <T variant="caption" color={prayed ? colors.night : day > today ? colors.muted : colors.ink}>{fromKey(day).getDate()}</T>
                  </View>
                </View>
              );
            })}
          </View>
        </Card>

        <SectionHeader title="Gratitude journal" action="See all" onAction={() => router.push('/me/journal')} />
        {gratitude.length === 0 ? (
          <Card onPress={() => router.push('/gratitude')} label="Write your first gratitude entry">
            <T color={colors.muted}>Nothing yet. Tap to write one thing you are thankful for.</T>
          </Card>
        ) : (
          <Card style={styles.journal}>
            {gratitude.slice(0, JOURNAL_PREVIEW).map((entry, index) => (
              <View key={entry.id} style={[styles.entry, index > 0 && styles.entryLine]}>
                <T variant="caption" color={colors.muted}>{shortDay(entry.day, today)}</T>
                <T variant="quote">{entry.text}</T>
              </View>
            ))}
          </Card>
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  hero: { gap: space.lg },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  heroEmoji: { fontSize: size.avatar, lineHeight: size.touch },
  graceRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  stats: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden' },
  stat: { flex: 1, alignItems: 'center', paddingVertical: space.lg, gap: space.xxs },
  statLine: { borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: colors.line },
  journal: { paddingVertical: 0 },
  entry: { gap: space.xxs, paddingVertical: space.lg },
  entryLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  save: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.peach, borderColor: colors.peach },
  saveEmoji: { fontSize: size.iconLarge, lineHeight: size.iconLarge + space.sm },
  month: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.xs },
  cell: { width: CELL_WIDTH, alignItems: 'center', justifyContent: 'center', minHeight: size.day },
  dot: { width: size.day - space.xs, height: size.day - space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  dotPrayed: { backgroundColor: colors.sage },
  dotGrace: { backgroundColor: colors.sageSoft },
  dotToday: { borderWidth: size.border, borderColor: colors.sage },
  semibold: { fontFamily: fonts.sansSemibold },
});
