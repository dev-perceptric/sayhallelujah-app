import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Segmented } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel, type PassageRef } from '@/data/books';
import {
  BACKDROPS,
  cardLayout,
  fitCard,
  IMAGE_FORMATS,
  IMAGE_PIXELS,
  isPlain,
  PLAIN_BACKDROPS,
  verseTextSize,
  type Backdrop,
  type ImageFormat,
} from '@/lib/verseImage';
import { shareViewAsImage } from '@/services/shareImage';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space } from '@/theme';

type Room = { width: number; height: number };

export default function ShareVerse() {
  const params = useLocalSearchParams<{ book: string; chapter: string; from: string; to?: string }>();
  const ref: PassageRef = { book: Number(params.book), chapter: Number(params.chapter), from: Number(params.from), to: Number(params.to ?? params.from) };
  const insets = useSafeAreaInsets();
  const version = useApp((s) => s.version);
  const { data } = usePassage(version, ref);
  const [format, setFormat] = useState<ImageFormat>('story');
  const [backdrop, setBackdrop] = useState<Backdrop>('ocean');
  const [room, setRoom] = useState<Room>({ width: 0, height: 0 });
  const [busy, setBusy] = useState(false);
  const card = useRef<ComponentRef<typeof View>>(null);
  const text = passageText(data);
  const reference = `${refLabel(ref)} · ${version}`;
  const box = fitCard(format, room);

  const shareText = () => Share.share({ message: `"${text}" ${refLabel(ref)} ${version}\n\nsayhallelujah.app` });

  const shareImage = async () => {
    if (!card.current || !text) return;
    setBusy(true);
    try {
      const shared = await shareViewAsImage(card.current, IMAGE_PIXELS[format], refLabel(ref));
      if (shared) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else await shareText();
    } catch {
      Alert.alert('Could not make the image', 'Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg }]}>
      <View style={styles.top}>
        <Press accessibilityRole="button" accessibilityLabel="Close" onPress={() => router.back()} style={styles.round}>
          <Icon name="close" color={colors.white} />
        </Press>
        <T variant="headline" color={colors.white}>Verse image</T>
        <View style={styles.round} />
      </View>

      <Segmented options={IMAGE_FORMATS} value={format} onChange={setFormat} />

      <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
        {box.width > 0 ? (
          <View style={[styles.card, box]}>
            <View ref={card} collapsable={false}>
              <VerseCard backdrop={backdrop} width={box.width} height={box.height} format={format} text={text} reference={reference} />
            </View>
          </View>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.swatchRail} contentContainerStyle={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel="Background">
        {BACKDROPS.map((key) => (
          <Press
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={`Background ${key}`}
            accessibilityState={{ selected: backdrop === key }}
            onPress={() => {
              if (backdrop !== key) Haptics.selectionAsync();
              setBackdrop(key);
            }}
            style={[styles.swatch, backdrop === key && styles.swatchOn]}>
            <Swatch backdrop={key} />
          </Press>
        ))}
      </ScrollView>

      <Button label={busy ? 'Making image…' : 'Share image'} variant="white" icon="share" disabled={busy || !text} onPress={shareImage} />
      <Press accessibilityRole="button" accessibilityLabel="Share as text" onPress={shareText} style={styles.textLink}>
        <T variant="sub" color={colors.white} center>Share as text</T>
      </Press>
    </View>
  );
}

function Swatch({ backdrop }: { backdrop: Backdrop }) {
  if (isPlain(backdrop)) return <View style={[styles.swatchFill, styles.swatchPlain, { backgroundColor: PLAIN_BACKDROPS[backdrop].background }]} />;
  return <Photo name={backdrop} radius={radius.pill} style={styles.swatchFill} />;
}

type CardProps = { backdrop: Backdrop; width: number; height: number; format: ImageFormat; text: string; reference: string };

/** The picture people share. Every size here scales with the card, so the saved image matches the preview. */
function VerseCard({ backdrop, width, height, format, text, reference }: CardProps) {
  const plain = isPlain(backdrop) ? PLAIN_BACKDROPS[backdrop] : null;
  const ink = plain?.text ?? colors.white;
  const soft = plain?.soft ?? colors.white;
  const verse = verseTextSize(format, text, width);
  const { pad, small, smallLine, brand, brandBottom } = cardLayout(width);

  const content: ReactNode = (
    <View style={[styles.cardInner, { padding: pad, gap: small }]}>
      <Text style={[styles.verse, verse, { color: ink }]}>{text || ' '}</Text>
      <Text style={[styles.reference, { color: soft, fontSize: small, lineHeight: smallLine }]}>{reference}</Text>
      <Text style={[styles.brand, { color: soft, fontSize: brand, bottom: brandBottom }]}>SayHallelujah</Text>
    </View>
  );

  if (isPlain(backdrop)) return <View style={{ width, height, backgroundColor: PLAIN_BACKDROPS[backdrop].background }}>{content}</View>;
  return (
    <Photo name={backdrop} scrim="full" style={{ width, height }}>
      {content}
    </Photo>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, paddingHorizontal: space.xl, gap: space.lg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  round: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  room: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.md, overflow: 'hidden' },
  cardInner: { flex: 1, justifyContent: 'center' },
  verse: { fontFamily: fonts.reading, textAlign: 'center' },
  reference: { fontFamily: fonts.sansSemibold, textAlign: 'center' },
  brand: { position: 'absolute', left: 0, right: 0, fontFamily: fonts.sansSemibold, textAlign: 'center', letterSpacing: 1, textTransform: 'uppercase' },
  swatchRail: { flexGrow: 0, marginHorizontal: -space.xl },
  swatches: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: space.xl, gap: space.sm },
  swatch: { width: size.swatch + space.xs, height: size.swatch + space.xs, borderRadius: radius.pill, borderWidth: size.border, borderColor: 'transparent', padding: space.xxs },
  swatchOn: { borderColor: colors.white },
  swatchFill: { flex: 1, borderRadius: radius.pill },
  swatchPlain: { borderWidth: size.hairline, borderColor: colors.glass },
  textLink: { minHeight: size.touch, justifyContent: 'center' },
});
