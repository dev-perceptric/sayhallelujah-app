import { StyleSheet } from 'react-native';

import { colors, fonts, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { T } from './T';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** Puts the icon after the label, as on a dropdown. */
  trailing?: boolean;
  /** Shows only the icon. The label is still read by VoiceOver. */
  iconOnly?: boolean;
  /** For use on a white surface instead of the cream page. */
  onWhite?: boolean;
};

/** A small rounded button for secondary actions and dropdown menus. */
export function PillButton({ icon, label, onPress, trailing, iconOnly, onWhite }: Props) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={space.xs}
      style={[styles.pill, onWhite && styles.onWhite, trailing && styles.trailing, iconOnly && styles.round]}>
      <Icon name={icon} size={size.iconSmall} />
      {iconOnly ? null : <T variant="sub" style={styles.label}>{label}</T>}
    </Press>
  );
}

const styles = StyleSheet.create({
  pill: { minHeight: size.chip, flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.cream },
  onWhite: { backgroundColor: colors.white },
  trailing: { flexDirection: 'row-reverse' },
  round: { width: size.chip, paddingHorizontal: 0, justifyContent: 'center' },
  label: { fontFamily: fonts.sansSemibold },
});
