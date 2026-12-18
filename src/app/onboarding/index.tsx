import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { actions } from '@/store/app';
import { colors, fonts, size, space } from '@/theme';

export default function Welcome() {
  const insets = useSafeAreaInsets();
  return (
    <Photo name="heroClose" scrim="bottom" style={styles.root} label="A woman raising her arms to the sky in a golden field">
      <View style={[styles.content, { paddingBottom: insets.bottom + space.lg }]}>
        <Icon name="sparkle" size={size.iconLarge} color={colors.sageSoft} />
        <T variant="display" color={colors.white} style={styles.title} accessibilityRole="header">
          Say Hallelujah.{'\n'}
          <T variant="display" color={colors.white} style={styles.second}>Every day.</T>
        </T>
        <T variant="body" color={colors.white} style={styles.body}>
          Five minutes with God to start your day. Read, pray and give thanks.
        </T>
        <Button label="Get started" variant="white" onPress={() => router.push('/onboarding/topics')} />
        <Press accessibilityRole="button" onPress={() => actions.finishOnboarding(false)} style={styles.ghost}>
          <T variant="callout" color={colors.white} center>I already have an account</T>
        </Press>
      </View>
    </Photo>
  );
}

const HERO_SIZE = space.huge + space.sm;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  content: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: space.xl, gap: space.md },
  title: { fontSize: HERO_SIZE, lineHeight: HERO_SIZE },
  second: { fontFamily: fonts.heading, fontSize: HERO_SIZE, lineHeight: HERO_SIZE },
  body: { marginBottom: space.sm },
  ghost: { minHeight: size.touch, justifyContent: 'center' },
});
