import { DatePicker, Host } from '@expo/ui/swift-ui';
import { accessibilityLabel, datePickerStyle, labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';

import { clockOf, clockOn } from '@/lib/clock';
import { colors } from '@/theme';
import type { TimeFieldProps } from './TimeField';

/** The native iOS time pill. Tapping it opens the system wheel. */
export function TimeField({ value, onChange, label }: TimeFieldProps) {
  return (
    <Host matchContents>
      <DatePicker
        selection={clockOn(value)}
        displayedComponents={['hourAndMinute']}
        onDateChange={(date) => onChange(clockOf(date))}
        modifiers={[labelsHidden(), datePickerStyle('compact'), tint(colors.accentText), accessibilityLabel(label)]}
      />
    </Host>
  );
}
