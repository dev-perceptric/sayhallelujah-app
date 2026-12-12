import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { T } from '@/components/T';
import { refLabel, type PassageRef } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { useApp } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const BACKDROPS: PhotoKey[] = ['ocean', 'meadow', 'dusk', 'lake', 'rose', 'night'];

export default function ShareVerse() {
  const params = useLocalSearchParams<{ book: string; chapter: string; from: string; to?: string }>();
  const ref: PassageRef = { book: Number(params.book), chapter: Number(params.chapter), from: Number(params.from), to: Number(params.to ?? params.from) };
  const insets = useSafeAreaInsets();
  const version = useApp((s) => s.version);
  const { data } = usePassage(version, ref);
  const [backdrop, setBackdrop] = useState<PhotoKey>('ocean');
  const text = passageText(data);

  const share = () => Share.share({ message: `"${text}" ${refLabel(ref)} ${version}\n\nsayhallelujah.app` });

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={styles.round}>
          <Icon name="close" color={colors.white} />
        </Pressable>
        <T variant="headline" color={colors.white}>Share verse</T>
        <View style={styles.round} />
      </View>

      <Photo name={backdrop} scrim="full" radius={radius.lg} style={styles.card}>
        <T variant="verse" color={colors.white} center>{text || ' '}</T>
        <T variant="caption" color={colors.white} center>{refLabel(ref)} · {version}</T>
        <T variant="label" color={colors.white} center style={styles.brand}>SayHallelujah</T>
      </Photo>

      <View style={styles.swatches}>
        {BACKDROPS.map((key) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={`Background ${key}`}
            accessibilityState={{ selected: backdrop === key }}
            onPress={() => setBackdrop(key)}
            style={[styles.swatch, backdrop === key && styles.swatchOn]}>
            <Photo name={key} radius={radius.pill} style={styles.swatchPhoto} />
          </Pressable>
        ))}
      </View>

      <Button label="Share" variant="white" icon="share" onPress={share} />
      <T variant="caption" color={colors.white} center>Sharing as an image comes in the next update.</T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, paddingHorizontal: space.xl, gap: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  card: { flex: 1, padding: space.xxl, justifyContent: 'center', gap: space.lg },
  brand: { marginTop: space.lg },
  swatches: { flexDirection: 'row', justifyContent: 'center', gap: space.md },
  swatch: { width: size.swatch + space.xs, height: size.swatch + space.xs, borderRadius: radius.pill, borderWidth: size.border, borderColor: 'transparent', padding: space.xxs },
  swatchOn: { borderColor: colors.white },
  swatchPhoto: { flex: 1 },
});
