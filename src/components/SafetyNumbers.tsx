import { Linking, StyleSheet, View } from 'react-native';

import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

const NUMBERS = [
  { title: 'In danger right now', detail: 'Call 911', tel: '911' },
  { title: 'Hurt by a partner or at home', detail: '1-800-799-7233, day or night', tel: '18007997233' },
  { title: 'A child or teen is being hurt', detail: 'Childhelp, 1-800-422-4453', tel: '18004224453' },
] as const;

/** People to call when someone is being hurt or may not be safe. */
export function SafetyNumbers() {
  return (
    <View style={styles.box}>
      <T variant="headline">You deserve to be safe</T>
      {NUMBERS.map((number) => (
        <Press key={number.tel} accessibilityRole="button" accessibilityHint="Calls this number" onPress={() => Linking.openURL(`tel:${number.tel}`)} style={styles.row}>
          <View style={styles.flex}>
            <T variant="sub" style={styles.flex}>{number.title}</T>
            <T variant="sub" color={colors.accentText}>{number.detail}</T>
          </View>
          <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
        </Press>
      ))}
      <T variant="caption" color={colors.muted}>These are US numbers. In other countries, your local emergency number can help.</T>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.sm, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.accentSoft },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.touch },
  flex: { flex: 1 },
});
