import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LINKS, PLAN_PRICES, TRIAL_DAYS, openLink, restorePurchases, startTrial, type PlanId } from '@/services/purchases';
import { colors, radius, size, space } from '@/theme';
import { Button } from './Button';
import { Screen } from './Controls';
import { Icon, type IconName } from './Icon';
import { T } from './T';

const REMINDER_DAY = 5;

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'check', title: 'Today', body: 'Full access starts. Pray, listen and rest.' },
  { icon: 'bell', title: `Day ${REMINDER_DAY}`, body: 'We send you a reminder before you pay.' },
  { icon: 'sparkle', title: `Day ${TRIAL_DAYS}`, body: 'Your plan starts. Cancel anytime before.' },
];

const INCLUDED = ['Every guided prayer and sleep story', 'All reading plans and challenges', 'Offline listening'];

type Props = { onDone: () => void; onClose: () => void; closeLabel?: string };

export function PaywallView({ onDone, onClose, closeLabel = 'Not now' }: Props) {
  const [plan, setPlan] = useState<PlanId>('yearly');
  const insets = useSafeAreaInsets();

  const start = async () => {
    if (await startTrial(plan)) onDone();
  };

  return (
    <Screen contentStyle={[styles.content, { paddingTop: insets.top + space.md }]}>
      <View style={styles.top}>
        <Pressable onPress={onClose} hitSlop={space.md} accessibilityRole="button">
          <T variant="callout" color={colors.muted} style={styles.underline}>{closeLabel}</T>
        </Pressable>
      </View>
      <T variant="largeTitle" accessibilityRole="header">Try everything free for {TRIAL_DAYS} days</T>
      <T variant="callout" color={colors.muted}>No charge today. Cancel in Settings in two taps.</T>

      <View style={styles.steps}>
        {STEPS.map((step) => (
          <View key={step.title} style={styles.step}>
            <View style={styles.stepIcon}><Icon name={step.icon} size={size.iconSmall} color={colors.sageText} weight="semibold" /></View>
            <View style={styles.flex}>
              <T variant="headline">{step.title}</T>
              <T variant="sub" color={colors.muted}>{step.body}</T>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.included}>
        {INCLUDED.map((item) => (
          <View key={item} style={styles.includedRow}>
            <Icon name="check" size={size.iconSmall} color={colors.sageText} weight="semibold" />
            <T variant="callout">{item}</T>
          </View>
        ))}
      </View>

      {(Object.keys(PLAN_PRICES) as PlanId[]).map((id) => {
        const info = PLAN_PRICES[id];
        const on = plan === id;
        return (
          <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setPlan(id)} style={[styles.plan, on && styles.planOn]}>
            {id === 'yearly' ? <View style={styles.tag}><T variant="label" color={colors.ink}>Save 58%</T></View> : null}
            <View style={styles.flex}>
              <T variant="headline">{info.title} · {info.price}</T>
              <T variant="sub" color={colors.muted}>{info.detail}</T>
            </View>
            <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
          </Pressable>
        );
      })}

      <Button label="Start my free week" onPress={start} haptic />
      <T variant="caption" color={colors.muted} center>
        {TRIAL_DAYS} days free, then {PLAN_PRICES[plan].price} per {plan === 'yearly' ? 'year' : 'month'}. Renews until you cancel.
      </T>
      <View style={styles.links}>
        <Pressable onPress={restorePurchases} hitSlop={space.sm}><T variant="caption" color={colors.muted} style={styles.underline}>Restore purchases</T></Pressable>
        <Pressable onPress={() => openLink(LINKS.terms)} hitSlop={space.sm}><T variant="caption" color={colors.muted} style={styles.underline}>Terms</T></Pressable>
        <Pressable onPress={() => openLink(LINKS.privacy)} hitSlop={space.sm}><T variant="caption" color={colors.muted} style={styles.underline}>Privacy</T></Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: space.lg, paddingHorizontal: space.xl },
  top: { alignItems: 'flex-end' },
  underline: { textDecorationLine: 'underline' },
  steps: { gap: space.md },
  step: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  stepIcon: { width: size.icon + space.sm, height: size.icon + space.sm, borderRadius: radius.pill, backgroundColor: colors.sageSoft, alignItems: 'center', justifyContent: 'center' },
  included: { gap: space.sm, padding: space.lg, backgroundColor: colors.peach, borderRadius: radius.md },
  includedRow: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', padding: space.lg, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: size.border, borderColor: colors.line },
  planOn: { borderColor: colors.ink },
  tag: { position: 'absolute', top: -space.md, right: space.lg, backgroundColor: colors.sage, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  radio: { width: size.icon + space.xxs, height: size.icon + space.xxs, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  radioDot: { width: space.sm, height: space.sm, borderRadius: radius.pill, backgroundColor: colors.white },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.xl },
});
