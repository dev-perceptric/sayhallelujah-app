/* eslint-disable ts-patterns/no-magic-numbers -- widget layouts compile to SwiftUI and cannot read constants declared outside the function */
import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit, padding, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type VerseWidgetProps = { reference: string; text: string };

/** Today's verse on the Home Screen and Lock Screen. Tapping it opens Today. */
const VerseWidget = (props: VerseWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const link = widgetURL('sayhallelujah://today');

  if (environment.widgetFamily === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={1} modifiers={[containerBackground('clear', 'widget'), link]}>
        <Text modifiers={[font({ textStyle: 'headline' })]}>{props.reference}</Text>
        <Text modifiers={[font({ textStyle: 'caption' }), lineLimit(2)]}>{props.text}</Text>
      </VStack>
    );
  }

  const small = environment.widgetFamily === 'systemSmall';
  return (
    <HStack modifiers={[containerBackground('#F8F3EA', 'widget'), link]}>
      <VStack alignment="leading" spacing={6}>
        <Text modifiers={[font({ size: 11, weight: 'bold' }), foregroundStyle('#5B6838')]}>VERSE OF THE DAY</Text>
        <Text modifiers={[font({ size: small ? 14 : 16, weight: 'medium' }), foregroundStyle('#1D1A10'), lineLimit(small ? 5 : 4)]}>{props.text}</Text>
        <Spacer />
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#675D4E'), padding({ top: 2 })]}>{props.reference}</Text>
      </VStack>
      <Spacer />
    </HStack>
  );
};

export default createWidget('VerseWidget', VerseWidget, {
  reference: 'Psalm 23:1',
  text: 'The LORD is my shepherd; I shall not want.',
});
