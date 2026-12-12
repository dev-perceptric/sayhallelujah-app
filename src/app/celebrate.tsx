import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { T } from '@/components/T';
import { useStreak } from '@/lib/streak';
import { colors, size, space } from '@/theme';

const TITLE_DELAY_MS = 250;
const BODY_DELAY_MS = 450;

export default function Celebrate() {
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const streak = useStreak();
  const insets = useSafeAreaInsets();
  const answered = kind === 'answered';

  const body = answered
    ? 'God answered. We moved this prayer to your answered list so you can look back and remember.'
    : `That's ${streak.current} ${streak.current === 1 ? 'day' : 'days'} in a row. Come back tomorrow to keep it going.`;

  return (
    <Photo name="night" scrim="full" style={styles.root}>
      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.center}>
          <Animated.View entering={ZoomIn.springify()}>
            <Icon name="sparkle" size={size.sparkle} color={colors.sageSoft} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(TITLE_DELAY_MS)}>
            <T variant="display" color={colors.white} center>{answered ? 'Praise God!' : 'Hallelujah!'}</T>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(BODY_DELAY_MS)}>
            <T color={colors.white} center style={styles.body}>{body}</T>
          </Animated.View>
        </View>
        <Button label="Amen" variant="white" onPress={() => router.back()} />
      </View>
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { flex: 1, paddingHorizontal: space.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.lg },
  body: { maxWidth: size.tileWidth * space.xxs },
});
