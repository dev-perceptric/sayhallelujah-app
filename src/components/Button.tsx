import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, size, space, alpha } from '@/theme';
import { Icon, type IconName } from './Icon';
import { T } from './T';

type Variant = 'ink' | 'white' | 'sage' | 'outline' | 'danger' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  haptic?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

const FILL: Record<Variant, { bg: string; fg: string; border?: string }> = {
  ink: { bg: colors.ink, fg: colors.white },
  white: { bg: colors.white, fg: colors.ink },
  sage: { bg: colors.sage, fg: colors.ink },
  outline: { bg: 'transparent', fg: colors.ink, border: colors.ink },
  danger: { bg: colors.danger, fg: colors.white },
  ghost: { bg: 'transparent', fg: colors.muted },
};

export function Button({ label, onPress, variant = 'ink', icon, haptic, disabled, style, accessibilityHint }: Props) {
  const fill = FILL[variant];
  const press = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: fill.bg, borderColor: fill.border ?? 'transparent', opacity: pressed || disabled ? alpha.pressed : 1 },
        style,
      ]}>
      {icon ? <Icon name={icon} color={fill.fg} size={size.icon} /> : null}
      <T variant="button" color={fill.fg} style={variant === 'sage' && styles.serif}>
        {label}
      </T>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.button,
    borderRadius: radius.pill,
    borderWidth: size.border,
    paddingHorizontal: space.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  serif: { fontFamily: fonts.serif, fontSize: space.xxl, lineHeight: space.xxxl },
});
