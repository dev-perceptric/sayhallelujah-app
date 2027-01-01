import { StyleSheet } from 'react-native';

import { clockLabel, HALF_HOURS, type Clock } from '@/lib/clock';
import { pick } from '@/lib/pick';
import { colors, radius, space } from '@/theme';
import { Press } from './Press';
import { T } from './T';

export type TimeFieldProps = { value: Clock; onChange: (value: Clock) => void; label: string };

const HALF_HOUR_LABELS = HALF_HOURS.map(clockLabel);

/** A time pill that opens a list of half-hour times. The iPhone uses the native wheel in TimeField.ios.tsx. */
export function TimeField({ value, onChange, label }: TimeFieldProps) {
  const choose = () =>
    pick(label, HALF_HOUR_LABELS, (choice) => {
      const match = HALF_HOURS.find((time) => clockLabel(time) === choice);
      if (match !== undefined) onChange(match);
    });

  return (
    <Press onPress={choose} accessibilityRole="button" accessibilityLabel={`${label}, ${clockLabel(value)}`} style={styles.pill}>
      <T variant="callout" color={colors.accentText}>{clockLabel(value)}</T>
    </Press>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.sm, backgroundColor: colors.page },
});
