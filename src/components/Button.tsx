import * as Haptics from 'expo-haptics';
import { StyleSheet, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, size, space, alpha } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Shine } from './Motion';
import { Press } from './Press';
import { T } from './T';

type Variant = 'ink' | 'white' | 'card' | 'sage' | 'outline' | 'danger' | 'ghost' | 'glass';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  /** Puts the icon after the label, as for a Next button. */
  trailing?: boolean;
  haptic?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  /** A band of light sweeps across, to draw the eye. */
  glow?: boolean;
};

const FILL: Record<Variant, { bg: ColorValue; fg: ColorValue; border?: ColorValue }> = {
  ink: { bg: colors.ink, fg: colors.onInk },
  white: { bg: colors.white, fg: colors.night },
  card: { bg: colors.card, fg: colors.ink },
  sage: { bg: colors.sage, fg: colors.night },
  outline: { bg: 'transparent', fg: colors.ink, border: colors.ink },
  danger: { bg: colors.danger, fg: colors.white },
  ghost: { bg: 'transparent', fg: colors.muted },
  glass: { bg: colors.glass, fg: colors.white },
};

export function Button({ label, onPress, variant = 'ink', icon, trailing, haptic, disabled, style, accessibilityHint, glow }: Props) {
  const fill = FILL[variant];
  const press = () => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={press}
      style={[styles.base, { backgroundColor: fill.bg, borderColor: fill.border ?? 'transparent', opacity: disabled ? alpha.pressed : 1 }, style]}>
      <Shine active={Boolean(glow) && !disabled} />
      {icon && !trailing ? <Icon name={icon} color={fill.fg} size={size.icon} /> : null}
      <T variant="button" color={fill.fg} style={variant === 'sage' && styles.serif}>
        {label}
      </T>
      {icon && trailing ? <Icon name={icon} color={fill.fg} size={size.icon} /> : null}
    </Press>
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
    overflow: 'hidden',
  },
  serif: { fontFamily: fonts.heading, fontSize: space.xl, lineHeight: space.xxl },
});
