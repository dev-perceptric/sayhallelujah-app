import { StyleSheet, View } from 'react-native';

import { colors, radius, size, space } from '@/theme';
import { Icon, type IconName } from './Icon';
import { T } from './T';

/** A small dark tag for the corner of a photo, such as "21 days" or "3 min". */
export function PhotoTag({ label, icon }: { label: string; icon?: IconName }) {
  return (
    <View style={styles.tag}>
      {icon ? <Icon name={icon} size={size.iconSmall} color={colors.white} /> : null}
      <T variant="label" color={colors.white}>{label}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.sm, paddingVertical: space.xs, borderRadius: radius.xs, backgroundColor: colors.tag },
});
