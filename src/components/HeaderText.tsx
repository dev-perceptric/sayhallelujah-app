import { Pressable, StyleSheet } from 'react-native';

import { alpha, colors, fonts, size } from '@/theme';
import { T } from './T';

/** Text button for a navigation bar: Cancel on the left, the confirming action on the right. */
export function HeaderText({ label, onPress, strong, disabled }: { label: string; onPress: () => void; strong?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} hitSlop={size.hairline} style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]}>
      <T color={disabled ? colors.muted : colors.accentText} style={strong ? styles.strong : undefined}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: size.touch, minHeight: size.touch, justifyContent: 'center', alignItems: 'center' },
  strong: { fontFamily: fonts.sansSemibold },
  pressed: { opacity: alpha.faint },
  disabled: { opacity: alpha.faint },
});
