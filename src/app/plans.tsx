import { router, Stack } from 'expo-router';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { Progress, Screen } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { countDone, PLAN_GROUPS, planLength, PLANS, progressKey } from '@/data/plans';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

/** Every Bible plan, by group. */
export default function Plans() {
  const planDays = useApp((s) => s.planDays);
  return (
    <>
      <Stack.Screen options={{ title: 'Bible plans' }} />
      <Screen>
        {PLAN_GROUPS.map((group) => (
          <Fragment key={group}>
            <T variant="title3" accessibilityRole="header" style={styles.group}>{group}</T>
            {PLANS.filter((plan) => plan.group === group).map((plan) => {
              const done = countDone(plan, planDays[progressKey(plan.id)]);
              const total = planLength(plan);
              return (
                <Press key={plan.id} accessibilityRole="button" accessibilityLabel={`${plan.title}, ${done} of ${total} days done`} onPress={() => router.push(`/plan/${plan.id}`)} style={styles.row}>
                  <Photo name={plan.photo} radius={radius.sm} style={styles.photo} />
                  <View style={styles.text}>
                    <T variant="headline">{plan.title}</T>
                    <T variant="sub" color={colors.muted}>{total} days · {plan.minutes} min a day</T>
                    {done > 0 ? <Progress value={done / total} /> : null}
                  </View>
                  <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
                </Press>
              );
            })}
          </Fragment>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  group: { marginTop: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, padding: space.md, paddingRight: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  photo: { width: size.step, height: size.step },
  text: { flex: 1, gap: space.sm },
});
