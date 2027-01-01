import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Fragment } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Progress } from '@/components/Controls';
import { HelpLine } from '@/components/HelpLine';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { calendarDay, countDone, dayLabel, nextPlanDay, planById, planLength, progressKey, startsOn } from '@/data/plans';
import { shortDay, todayKey } from '@/lib/dates';
import { shareText } from '@/services/shareText';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

const NO_DAYS: number[] = [];

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = planById(id);
  const done = useApp((s) => s.planDays[progressKey(id)] ?? NO_DAYS);
  if (!plan) return <Redirect href="/library" />;
  const today = calendarDay(plan.id);
  const start = startsOn(plan.id);
  const nextDay = nextPlanDay(plan, done);
  const total = planLength(plan);
  const count = countDone(plan, done);
  const nextLabel = nextDay === today ? 'Today' : count > 0 ? 'Up next' : 'Start here';
  const together = plan.days.some((day) => day.prayer);

  return (
    <ScrollView style={styles.root} contentInsetAdjustmentBehavior="never">
      <Photo name={plan.photo} scrim="full" style={styles.header}>
        <T variant="label" color={colors.white}>{plan.label}</T>
        <T variant="largeTitle" color={colors.white} style={styles.title}>{plan.title}</T>
        <T variant="sub" color={colors.white}>{total} days · {plan.minutes} min a day{start ? ` · Starts ${shortDay(start, todayKey())}` : ''}</T>
        <Progress value={count / total} light />
        <T variant="caption" color={colors.white}>{count} of {total} done</T>
      </Photo>
      <View style={styles.list}>
        {together ? (
          <View style={styles.actions}>
            {today ? <Button label={`Open ${dayLabel(plan, today)}`} onPress={() => router.push(`/plan/${plan.id}/${today}`)} /> : null}
            <Button label="Do this with a friend" variant="outline" onPress={() => shareText(`I'm walking through ${plan.title} in the SayHallelujah app. It's a short Bible reading, a prayer and one small thing each day. Want to do it with me? sayhallelujah.app`)} />
          </View>
        ) : null}
        {plan.days.map((day, index) => {
          const number = index + 1;
          const complete = done.includes(number);
          const label = dayLabel(plan, number);
          const next = number === nextDay;
          return (
            <Fragment key={number}>
            {day.section && day.section !== plan.days[index - 1]?.section ? <T variant="title3" style={styles.section}>{day.section}</T> : null}
            <Press
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${day.title}${complete ? ', done' : ''}`}
              onPress={() => router.push(`/plan/${plan.id}/${number}`)}
              style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.line, number === 1 && styles.hidden, (complete || next) && styles.lineDone]} />
                <View style={[styles.badge, complete && styles.badgeDone, next && styles.badgeNext]}>
                  {complete ? <Icon name="check" size={size.iconSmall} color={colors.onInk} /> : <T variant="caption" style={styles.semibold}>{day.name ? '✦' : label.replace('Day ', '')}</T>}
                </View>
                <View style={[styles.line, number === plan.days.length && styles.hidden, complete && styles.lineDone]} />
              </View>
              <View style={[styles.card, next && styles.cardNext]}>
              <View style={styles.flex}>
                {next ? <T variant="label" color={colors.accentText}>{nextLabel}</T> : null}
                <T variant="headline" color={complete ? colors.muted : colors.ink}>{day.title}</T>
                <T variant="sub" color={colors.muted}>{day.name ? `${day.name} · ` : ''}{refLabel(day.passage)} · {plan.minutes} min</T>
              </View>
              {next ? <View style={styles.play}><Icon name="play" size={size.icon} color={colors.night} /></View> : <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />}
              </View>
            </Press>
            </Fragment>
          );
        })}
        {plan.group === 'Hard days' ? <HelpLine light /> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.page },
  header: { minHeight: size.planHeader, padding: space.xl, paddingTop: size.planHeader / space.xxs, justifyContent: 'flex-end', gap: space.md },
  title: { lineHeight: size.touch },
  list: { padding: space.lg, paddingTop: space.xxl, paddingBottom: space.huge },
  actions: { gap: space.sm, marginBottom: space.lg },
  section: { marginTop: space.xxl, marginBottom: space.md },
  row: { flexDirection: 'row', gap: space.md },
  rail: { alignItems: 'center' },
  line: { flex: 1, width: size.border, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.accent },
  hidden: { opacity: 0 },
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.sm, paddingHorizontal: space.lg, paddingVertical: space.xl, borderRadius: radius.md, backgroundColor: colors.card },
  cardNext: { backgroundColor: colors.accentSoft, paddingVertical: space.xxl },
  play: { width: size.play, height: size.play, borderRadius: radius.pill, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  badge: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.fieldBg, alignItems: 'center', justifyContent: 'center' },
  badgeDone: { backgroundColor: colors.accentText },
  badgeNext: { backgroundColor: colors.card, borderWidth: size.border + size.hairline, borderColor: colors.accent },
  flex: { flex: 1, gap: space.sm },
  semibold: { fontFamily: fonts.sansSemibold },
});
