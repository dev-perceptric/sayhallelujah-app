import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { recapHeadline, recapToShow, weekRecap } from '@/lib/recap';
import { useToday } from '@/lib/useToday';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

const EMOJI_SIZE = 28;

/** Shows on Sunday and Monday and opens the weekly recap. */
export function RecapCard() {
  const prayedDays = useApp((s) => s.prayedDays);
  const prayerLog = useApp((s) => s.prayerLog);
  const gratitude = useApp((s) => s.gratitude);
  const myPrayers = useApp((s) => s.myPrayers);
  const today = useToday();
  const week = recapToShow(today);
  if (!week) return null;
  const recap = weekRecap({ prayedDays, prayerLog, gratitude, myPrayers }, week);
  const headline = recapHeadline(recap, week === today);

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`Your week with God. ${headline} Open your recap.`}
      onPress={() => router.push({ pathname: '/recap', params: { week } })}
      style={styles.card}>
      <T style={styles.emoji} accessible={false}>🙌</T>
      <View style={styles.flex}>
        <T variant="headline">Your week with God</T>
        <T variant="sub" color={colors.muted}>{headline} See your recap.</T>
      </View>
      <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.peach },
  emoji: { fontSize: EMOJI_SIZE, lineHeight: EMOJI_SIZE + space.sm },
  flex: { flex: 1 },
});
