import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Controls';
import { Icon, type IconName } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { T } from '@/components/T';
import { VERSION_NAMES } from '@/bible/queries';
import { clockLabel } from '@/lib/clock';
import { DEFAULT_PRAYER_TIME, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const TOPICS_SHOWN = 2;
const HERO_HEIGHT = 300;

export default function Ready() {
  const insets = useSafeAreaInsets();
  const { topics, minutes, version, reminders, prayerTimes } = useApp((s) => s);
  const when = reminders.morning ? `Every day at ${clockLabel(prayerTimes[0] ?? DEFAULT_PRAYER_TIME)}` : 'Whenever you are ready';
  const focus = topics.slice(0, TOPICS_SHOWN).join(' and ').toLowerCase() || 'your day';
  const rows: { icon: IconName; title: string; detail: string }[] = [
    { icon: 'book', title: `A verse for ${focus}`, detail: VERSION_NAMES[version] },
    { icon: 'sun', title: `A ${minutes}-minute guided prayer`, detail: 'Picked for what you are carrying' },
    { icon: 'heart', title: 'One thing you are thankful for', detail: 'Your gratitude journal grows daily' },
  ];
  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + space.lg }]}>
      <ScrollView style={styles.flex} contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.content}>
        <Photo name="walk" scrim="full" drift style={[styles.hero, { minHeight: HERO_HEIGHT + insets.top, paddingTop: insets.top + space.xl }]}>
          <T variant="largeTitle" color={colors.white} accessibilityRole="header">Your plan is ready</T>
          <T variant="body" color={colors.white}>{when}, {minutes} minutes with God.</T>
        </Photo>
        <Card style={styles.card}>
          {rows.map((row) => (
            <View key={row.title} style={styles.row}>
              <View style={styles.icon}><Icon name={row.icon} color={colors.sageText} /></View>
              <View style={styles.flex}>
                <T variant="headline">{row.title}</T>
                <T variant="sub" color={colors.muted}>{row.detail}</T>
              </View>
            </View>
          ))}
        </Card>
      </ScrollView>
      <View style={styles.footer}>
        <Button label="See my plan" onPress={() => router.push('/onboarding/paywall')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { paddingBottom: space.xl },
  hero: { paddingHorizontal: space.xl, paddingBottom: space.huge, justifyContent: 'flex-end', gap: space.xs },
  card: { gap: space.lg, marginTop: -space.xxl, marginHorizontal: space.lg },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  icon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  footer: { paddingHorizontal: space.xl, paddingTop: space.sm },
});
