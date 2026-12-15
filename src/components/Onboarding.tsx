import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, size, space } from '@/theme';
import { Button } from './Button';
import { Screen } from './Controls';
import { Icon } from './Icon';
import { T } from './T';

export const ONBOARDING_STEPS = 4;

type Props = { step: number; title: string; body: string; next: Href; children: ReactNode; canContinue?: boolean; onContinue?: () => void };

/** Shared frame for the quiz steps: back button, progress, question, answers, Continue. */
export function QuizStep({ step, title, body, next, children, canContinue = true, onContinue }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + space.lg }]}>
      <Screen contentStyle={[styles.content, { paddingTop: insets.top + space.sm }]}>
        <View style={styles.top}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <Icon name="chevronLeft" size={size.icon} weight="semibold" />
          </Pressable>
          <View style={styles.dots} accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${ONBOARDING_STEPS}`}>
            {Array.from({ length: ONBOARDING_STEPS }, (_, index) => (
              <View key={index} style={[styles.dot, index < step && styles.dotOn]} />
            ))}
          </View>
          <View style={styles.back} />
        </View>
        <T variant="largeTitle" accessibilityRole="header">{title}</T>
        <T variant="callout" color={colors.muted} style={styles.body}>{body}</T>
        {children}
      </Screen>
      <View style={styles.footer}>
        <Button label="Continue" onPress={onContinue ?? (() => router.push(next))} disabled={!canContinue} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { gap: space.md, paddingHorizontal: space.xl },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginLeft: -space.md, marginRight: -space.md, marginBottom: space.md },
  back: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.fieldBg },
  dots: { flex: 1, flexDirection: 'row', gap: space.xs },
  dot: { flex: 1, height: size.progress, borderRadius: size.progress, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.ink },
  body: { marginBottom: space.sm },
  footer: { paddingHorizontal: space.xl, paddingTop: space.sm, backgroundColor: colors.cream },
});
