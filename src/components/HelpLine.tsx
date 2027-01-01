import { Linking, StyleSheet } from 'react-native';

import { colors, radius, space } from '@/theme';
import { Press } from './Press';
import { T } from './T';

/** A way to reach a real person, near the words people open on their hardest days. `light` is for light pages. */
export function HelpLine({ light }: { light?: boolean }) {
  const color = light ? colors.ink : colors.white;
  return (
    <Press accessibilityRole="button" accessibilityHint="Calls 988" onPress={() => Linking.openURL('tel:988')} style={[styles.help, light && styles.light]}>
      <T variant="headline" color={color}>Need to talk to someone?</T>
      <T variant="sub" color={color}>In the US, you can call or text 988 any time, day or night. Tap here to call. In other countries, your local emergency number can help.</T>
    </Press>
  );
}

const styles = StyleSheet.create({
  help: { gap: space.xs, marginTop: space.lg, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.scrim },
  light: { backgroundColor: colors.accentSoft },
});
