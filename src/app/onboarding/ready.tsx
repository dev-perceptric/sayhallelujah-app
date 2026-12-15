import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card, Screen } from '@/components/Controls';
import { Icon, type IconName } from '@/components/Icon';
import { T } from '@/components/T';
import { VERSION_NAMES } from '@/bible/queries';
import { clockLabel } from '@/lib/clock';
import { DEFAULT_PRAYER_TIME, useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const TOPICS_SHOWN = 2;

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
      <Screen contentStyle={[styles.content, { paddingTop: insets.top + space.huge }]}>
        <Icon name="sparkle" size={size.iconLarge + space.sm} color={colors.sage} />
        <T variant="largeTitle" accessibilityRole="header">Your plan is ready</T>
        <T variant="body" color={colors.muted}>{when}, {minutes} minutes with God.</T>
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
      </Screen>
      <View style={styles.footer}>
        <Button label="See my plan" onPress={() => router.push('/onboarding/paywall')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { gap: space.md, paddingHorizontal: space.xl },
  card: { gap: space.lg, marginTop: space.md },
  row: { flexDirection: 'row', gap: space.md, alignItems: 'center' },
  icon: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  footer: { paddingHorizontal: space.xl },
});
