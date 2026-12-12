import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { photos, type PhotoKey } from '@/data/photos';

type Scrim = 'none' | 'bottom' | 'full' | 'left' | 'hero';

const SCRIMS: Record<Scrim, string | undefined> = {
  none: undefined,
  bottom: 'linear-gradient(180deg, rgba(29,26,16,0.05) 30%, rgba(29,26,16,0.62) 100%)',
  full: 'linear-gradient(180deg, rgba(29,26,16,0.35) 0%, rgba(29,26,16,0.45) 50%, rgba(29,26,16,0.7) 100%)',
  left: 'linear-gradient(90deg, rgba(29,26,16,0.62) 0%, rgba(29,26,16,0.15) 100%)',
  hero: 'linear-gradient(180deg, rgba(29,26,16,0.4) 0%, rgba(29,26,16,0) 22%, rgba(29,26,16,0.05) 45%, rgba(29,26,16,0.68) 100%)',
};

type Props = {
  name: PhotoKey;
  scrim?: Scrim;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Describe the photo when it carries meaning; leave out for decoration. */
  label?: string;
};

export function Photo({ name, scrim = 'none', radius = 0, style, children, label }: Props) {
  const gradient = SCRIMS[scrim];
  return (
    <View style={[styles.wrap, { borderRadius: radius }, style]} accessible={Boolean(label)} accessibilityLabel={label} accessibilityRole={label ? 'image' : undefined}>
      <Image source={photos[name]} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
      {gradient ? <View style={[StyleSheet.absoluteFill, { backgroundImage: gradient }]} pointerEvents="none" /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { overflow: 'hidden' } });
