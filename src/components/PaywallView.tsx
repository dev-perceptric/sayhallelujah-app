import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LINKS, TRIAL_DAYS, TRIAL_WARNING_DAYS, openLink, restorePurchases, startTrial, usePlans, type PlanId } from '@/services/purchases';
import { colors, radius, size, space } from '@/theme';
import { Button } from './Button';
import { Card, Radio } from './Controls';
import { Icon, type IconName } from './Icon';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

const REMINDER_DAY = TRIAL_DAYS - TRIAL_WARNING_DAYS;
const PLAN_ORDER: PlanId[] = ['yearly', 'monthly'];
const HERO_HEIGHT = 230;
/** Keeps a number and its word on the same line. */
const NBSP = '\u00A0';

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'check', title: 'Today', body: 'Full access starts. Pray, listen and rest.' },
  { icon: 'bell', title: `Day ${REMINDER_DAY}`, body: 'We send you a reminder before you pay.' },
  { icon: 'sparkle', title: `Day ${TRIAL_DAYS}`, body: 'Your plan starts. Cancel anytime before.' },
];

const INCLUDED = ['Every guided prayer and sleep story', 'All reading plans and challenges', 'Offline listening'];

/** With a closeLabel the corner shows that word (for onboarding); without one it shows a round close button. */
type Props = { onDone: () => void; onClose: () => void; closeLabel?: string };

/** The plans scroll; the button and what it costs stay on screen, on any size of phone. */
export function PaywallView({ onDone, onClose, closeLabel }: Props) {
  const [plan, setPlan] = useState<PlanId>('yearly');
  const [busy, setBusy] = useState(false);
  const insets = useSafeAreaInsets();
  const { plans, savings } = usePlans();
  const chosen = plans[plan];

  const start = async () => {
    setBusy(true);
    const started = await startTrial(plan);
    setBusy(false);
    if (started) onDone();
  };

  return (
    <View style={styles.root}>
      <ScrollView style={styles.flex} contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.scroll}>
        <Photo name="hands" scrim="full" style={[styles.hero, { minHeight: HERO_HEIGHT + insets.top, paddingTop: insets.top + space.sm }]}>
          <Press
            onPress={onClose}
            hitSlop={space.sm}
            accessibilityRole="button"
            accessibilityLabel={closeLabel ?? 'Close'}
            style={[styles.close, closeLabel ? styles.closeText : styles.closeRound]}>
            {closeLabel ? <T variant="callout" color={colors.white}>{closeLabel}</T> : <Icon name="close" size={size.iconSmall} color={colors.white} weight="semibold" />}
          </Press>
          <View style={styles.heroText}>
            <T variant="largeTitle" color={colors.white} accessibilityRole="header">Try everything free for {`${TRIAL_DAYS}${NBSP}days`}</T>
            <T variant="callout" color={colors.white}>No charge today. Cancel in Settings in two{NBSP}taps.</T>
          </View>
        </Photo>

        <View style={styles.sheet}>
          <View style={styles.plans} accessibilityRole="radiogroup">
            {PLAN_ORDER.map((id) => {
              const info = plans[id];
              const on = plan === id;
              return (
                <Press
                  key={id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={`${info.title}, ${info.price} per ${info.per}. ${info.detail}${id === 'yearly' && savings > 0 ? `. Save ${savings}%` : ''}`}
                  onPress={() => setPlan(id)}
                  style={[styles.plan, on && styles.planOn]}>
                  {id === 'yearly' && savings > 0 ? <View style={styles.tag}><T variant="label" color={colors.night}>Save {savings}%</T></View> : null}
                  <View style={styles.planHead}>
                    <T variant="sub" style={styles.flex}>{info.title}</T>
                    <Radio on={on} />
                  </View>
                  <T variant="title">{info.price}</T>
                  <T variant="caption" color={colors.muted}>{info.detail}</T>
                </Press>
              );
            })}
          </View>

          <View>
            {STEPS.map((step, index) => {
              const last = index === STEPS.length - 1;
              return (
                <View key={step.title} style={styles.step}>
                  {last ? null : <View style={styles.stepLine} />}
                  <View style={styles.stepIcon}><Icon name={step.icon} size={size.iconSmall} color={colors.sageText} weight="semibold" /></View>
                  <View style={[styles.flex, !last && styles.stepText]}>
                    <T variant="headline">{step.title}</T>
                    <T variant="sub" color={colors.muted}>{step.body}</T>
                  </View>
                </View>
              );
            })}
          </View>

          <Card style={styles.included}>
            {INCLUDED.map((item) => (
              <View key={item} style={styles.includedRow}>
                <Icon name="check" size={size.iconSmall} color={colors.sageText} weight="semibold" />
                <T variant="callout" style={styles.flex}>{item}</T>
              </View>
            ))}
          </Card>

          <View style={styles.links}>
            <Press accessibilityRole="button" onPress={restorePurchases} style={styles.link}><T variant="sub" color={colors.sageText}>Restore purchases</T></Press>
            <Press accessibilityRole="link" onPress={() => openLink(LINKS.terms)} style={styles.link}><T variant="sub" color={colors.sageText}>Terms</T></Press>
            <Press accessibilityRole="link" onPress={() => openLink(LINKS.privacy)} style={styles.link}><T variant="sub" color={colors.sageText}>Privacy</T></Press>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <Button label={busy ? 'One moment…' : 'Start my free week'} onPress={start} disabled={busy} haptic />
        <T variant="caption" color={colors.muted} center maxFontSizeMultiplier={size.maxText}>
          {TRIAL_DAYS} days free, then {chosen.price} per {chosen.per}. Renews until you cancel. Cancel anytime in Settings at least a day before it renews.
        </T>
      </View>
    </View>
  );
}

const STEP_ICON = size.icon + space.sm;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  scroll: { paddingBottom: space.sm },
  hero: { paddingHorizontal: space.xl, paddingBottom: space.huge, justifyContent: 'space-between', gap: space.lg },
  heroText: { gap: space.xs },
  close: { alignSelf: 'flex-end', minHeight: size.touch, borderRadius: radius.pill, backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center' },
  closeRound: { width: size.touch },
  closeText: { paddingHorizontal: space.lg },
  sheet: { marginTop: -space.xxl, paddingTop: space.xxl, paddingHorizontal: space.xl, gap: space.xl, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, backgroundColor: colors.cream },
  plans: { flexDirection: 'row', gap: space.md },
  plan: { flex: 1, padding: space.lg, gap: space.xxs, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: size.border, borderColor: colors.line },
  planOn: { borderColor: colors.ink },
  planHead: { flexDirection: 'row', alignItems: 'center' },
  tag: { position: 'absolute', top: -space.md, left: space.lg, backgroundColor: colors.sage, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  step: { flexDirection: 'row', gap: space.md },
  stepText: { paddingBottom: space.lg },
  stepIcon: { width: STEP_ICON, height: STEP_ICON, borderRadius: radius.pill, backgroundColor: colors.sageSoft, alignItems: 'center', justifyContent: 'center' },
  stepLine: { position: 'absolute', top: 0, bottom: 0, left: STEP_ICON / 2 - 1, width: space.xxs, backgroundColor: colors.sageSoft },
  included: { gap: space.sm },
  includedRow: { flexDirection: 'row', gap: space.sm, alignItems: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: space.xl },
  link: { minHeight: size.touch, justifyContent: 'center' },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, gap: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, backgroundColor: colors.cream },
});
