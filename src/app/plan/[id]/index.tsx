import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Progress } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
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
            <Pressable
              key={day.title}
              accessibilityRole="button"
              accessibilityLabel={`Day ${number}, ${day.title}${complete ? ', done' : ''}`}
              onPress={() => router.push(`/plan/${plan.id}/${number}`)}
              style={[styles.row, next && styles.rowNext]}>
              <View style={[styles.badge, complete && styles.badgeDone]}>
                {complete ? <Icon name="check" size={size.iconSmall} color={colors.white} /> : <T variant="caption" style={styles.semibold}>{number}</T>}
              </View>
              <View style={styles.flex}>
                <T variant="headline">{day.title}</T>
                <T variant="caption" color={colors.muted}>{refLabel(day.passage)}</T>
              </View>
              <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  header: { minHeight: size.planHeader, padding: space.xl, paddingTop: size.planHeader / space.xxs, justifyContent: 'flex-end', gap: space.sm },
  list: { padding: space.lg, gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: size.hairline, borderColor: colors.line, minHeight: size.touch },
  rowNext: { borderColor: colors.sage, borderWidth: size.border },
  badge: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.fieldBg, alignItems: 'center', justifyContent: 'center' },
  badgeDone: { backgroundColor: colors.sageText },
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
});
