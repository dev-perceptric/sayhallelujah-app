/* eslint-disable ts-patterns/no-magic-numbers -- widget layouts compile to SwiftUI and cannot read constants declared outside the function */
import { AccessoryWidgetBackground, HStack, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, widgetURL } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type StreakWidgetProps = { streak: number; prayedToday: boolean };

/** Your streak 🔥 on the Home Screen and Lock Screen. Tapping it opens Today. */
const StreakWidget = (props: StreakWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const link = widgetURL('sayhallelujah://today');
  const days = props.streak === 1 ? 'day' : 'days';

  if (environment.widgetFamily === 'accessoryInline') {
    return <Text modifiers={[link]}>{`🔥 ${props.streak}-day streak`}</Text>;
  }

  if (environment.widgetFamily === 'accessoryCircular') {
    return (
      <ZStack modifiers={[containerBackground('clear', 'widget'), link]}>
        <AccessoryWidgetBackground />
        <VStack spacing={0}>
          <Text modifiers={[font({ size: 14 })]}>🔥</Text>
          <Text modifiers={[font({ size: 20, weight: 'bold', design: 'rounded' })]}>{`${props.streak}`}</Text>
        </VStack>
      </ZStack>
    );
  }

  return (
    <HStack modifiers={[containerBackground('#F8F3EA', 'widget'), link]}>
      <VStack alignment="leading" spacing={2}>
        <Text modifiers={[font({ size: 28 })]}>🔥</Text>
        <Text modifiers={[font({ size: 44, weight: 'bold', design: 'rounded' }), foregroundStyle('#1D1A10')]}>{`${props.streak}`}</Text>
        <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle('#1D1A10')]}>{`${days} in a row`}</Text>
        <Spacer />
        <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(props.prayedToday ? '#5B6838' : '#675D4E')]}>
          {props.prayedToday ? 'Prayed today ✓' : 'Pray today to keep it'}
        </Text>
      </VStack>
      <Spacer />
    </HStack>
  );
};

export default createWidget('StreakWidget', StreakWidget, { streak: 0, prayedToday: false });
