import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Progress } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import { planById } from '@/data/plans';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

const NO_DAYS: number[] = [];

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = planById(id);
  const done = useApp((s) => s.planDays[id] ?? NO_DAYS);
  if (!plan) return <Redirect href="/library" />;
  const nextDay = plan.days.findIndex((_, index) => !done.includes(index + 1)) + 1;

  return (
    <ScrollView style={styles.root} contentInsetAdjustmentBehavior="never">
      <Photo name={plan.photo} scrim="full" style={styles.header}>
        <T variant="label" color={colors.white}>{plan.label}</T>
        <T variant="largeTitle" color={colors.white}>{plan.title}</T>
        <T variant="sub" color={colors.white}>{plan.days.length} days · {plan.minutes} min a day</T>
        <Progress value={done.length / plan.days.length} light />
        <T variant="caption" color={colors.white}>{done.length} of {plan.days.length} done</T>
      </Photo>
      <View style={styles.list}>
        {plan.days.map((day, index) => {
          const number = index + 1;
          const complete = done.includes(number);
          const next = number === nextDay;
          return (
            <Press
              key={day.title}
              accessibilityRole="button"
              accessibilityLabel={`Day ${number}, ${day.title}${complete ? ', done' : ''}`}
              onPress={() => router.push(`/plan/${plan.id}/${number}`)}
              style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.line, number === 1 && styles.hidden, (complete || next) && styles.lineDone]} />
                <View style={[styles.badge, complete && styles.badgeDone, next && styles.badgeNext]}>
                  {complete ? <Icon name="check" size={size.iconSmall} color={colors.onInk} /> : <T variant="caption" style={styles.semibold}>{number}</T>}
                </View>
                <View style={[styles.line, number === plan.days.length && styles.hidden, complete && styles.lineDone]} />
              </View>
              <View style={[styles.card, next && styles.cardNext]}>
              <View style={styles.flex}>
                {next ? <T variant="label" color={colors.sageText}>{done.length > 0 ? 'Up next' : 'Start here'}</T> : null}
                <T variant="headline" color={complete ? colors.muted : colors.ink}>{day.title}</T>
                <T variant="sub" color={colors.muted}>{refLabel(day.passage)} · {plan.minutes} min</T>
              </View>
              {next ? <View style={styles.play}><Icon name="play" size={size.icon} color={colors.night} /></View> : <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />}
              </View>
            </Press>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { minHeight: size.planHeader, padding: space.xl, paddingTop: size.planHeader / space.xxs, justifyContent: 'flex-end', gap: space.sm },
  list: { padding: space.lg },
  row: { flexDirection: 'row', gap: space.md },
  rail: { alignItems: 'center' },
  line: { flex: 1, width: size.border, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.sage },
  hidden: { opacity: 0 },
  card: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xs, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  cardNext: { backgroundColor: colors.sageSoft, paddingVertical: space.xl },
  play: { width: size.play, height: size.play, borderRadius: radius.pill, backgroundColor: colors.sage, alignItems: 'center', justifyContent: 'center' },
  badge: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.fieldBg, alignItems: 'center', justifyContent: 'center' },
  badgeDone: { backgroundColor: colors.sageText },
  badgeNext: { backgroundColor: colors.card, borderWidth: size.border + size.hairline, borderColor: colors.sage },
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
});
