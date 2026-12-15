import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { Pick } from '@/lib/picks';
import { colors, fonts, motion, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

/** Square cover with a title underneath. Songs use Apple's cover art; films sit on one of the app's photos. */
export function PickCard({ pick }: { pick: Pick }) {
  const detail = pick.kind === 'song' ? pick.artist : `Film · ${pick.year ?? ''}`;
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${pick.title}, ${detail ?? ''}`} onPress={() => router.push(`/pick/${pick.id}`)} style={styles.card}>
      {pick.art ? (
        <Image source={{ uri: pick.art }} style={styles.cover} contentFit="cover" transition={motion.fast} accessible={false} />
      ) : (
        <Photo name={pick.photo ?? 'dusk'} scrim="bottom" radius={radius.md} style={[styles.cover, styles.film]}>
          <Icon name="film" color={colors.white} size={size.icon} />
          <T variant="headline" color={colors.white} numberOfLines={2}>{pick.title}</T>
        </Photo>
      )}
      <View style={styles.text}>
        <T variant="sub" style={styles.title} numberOfLines={1}>{pick.title}</T>
        <T variant="caption" color={colors.muted} numberOfLines={1}>{detail}</T>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { width: size.tileWidth, gap: space.sm },
  cover: { width: size.tileWidth, height: size.tileWidth, borderRadius: radius.md, backgroundColor: colors.fieldBg },
  film: { padding: space.md, justifyContent: 'space-between' },
  text: { gap: space.xxs },
  title: { fontFamily: fonts.sansSemibold },
});
