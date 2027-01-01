import { StyleSheet, View } from 'react-native';

import type { PhotoKey } from '@/data/photos';
import { colors, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

type Props = { title: string; detail: string; photo: PhotoKey; locked?: boolean; onPress: () => void };

/** A picture with its name underneath, for rows that scroll sideways. */
export function MediaCard({ title, detail, photo, locked, onPress }: Props) {
  return (
    <Press accessibilityRole="button" accessibilityLabel={`${title}, ${detail}${locked ? ', Plus' : ''}`} onPress={onPress} style={styles.card}>
      <Photo name={photo} radius={radius.md} style={styles.photo}>
        {locked ? <View style={styles.lock}><Icon name="lock" size={size.iconSmall} color={colors.white} /></View> : null}
      </Photo>
      <View style={styles.words}>
        <T variant="headline" numberOfLines={2}>{title}</T>
        <T variant="sub" color={colors.muted} numberOfLines={1}>{detail}</T>
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: { width: size.tileWidth, gap: space.sm },
  photo: { width: size.tileWidth, height: size.tileWidth },
  lock: { position: 'absolute', top: space.sm, right: space.sm, width: size.iconLarge, height: size.iconLarge, borderRadius: radius.pill, backgroundColor: colors.tag, alignItems: 'center', justifyContent: 'center' },
  words: { gap: space.xxs },
});
