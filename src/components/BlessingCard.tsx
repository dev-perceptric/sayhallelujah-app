import { StyleSheet, Text, View } from 'react-native';

import type { PhotoKey } from '@/data/photos';
import { BLESSING_SHAPE, blessingSizes, type Paper } from '@/lib/blessings';
import { fonts, size } from '@/theme';
import { Arch } from './Arch';

const BOTH_SIDES = 2;

type Props = { width: number; paper: Paper; photo: PhotoKey; to: string; note: string; from: string; verse: string; reference: string };

/** The card people send: a photo in a church window, a handwritten note and a verse. */
export function BlessingCard({ width, paper, photo, to, note, from, verse, reference }: Props) {
  const s = blessingSizes(width, verse.length, note.length);
  const rim = (s.rim + size.hairline) * BOTH_SIDES;
  const script = { fontFamily: fonts.script, color: paper.ink };
  return (
    <View
      accessible
      accessibilityLabel={`Your card. ${to ? `For ${to}. ` : ''}${note} ${verse} ${reference}${from ? `. From ${from}` : ''}`}
      style={{ width, height: width * BLESSING_SHAPE, backgroundColor: paper.background, padding: s.frame }}>
      <View style={[styles.frame, { borderColor: paper.line, borderRadius: s.corner, paddingHorizontal: s.pad, paddingTop: s.pad, paddingBottom: s.gap, gap: s.gap }]}>
        <View style={[styles.window, { minHeight: s.archMin, width: s.arch + rim, borderColor: paper.line, padding: s.rim, borderTopLeftRadius: s.arch, borderTopRightRadius: s.arch, borderBottomLeftRadius: s.corner + s.rim, borderBottomRightRadius: s.corner + s.rim }]}>
          <Arch photo={photo} width={s.arch} style={styles.fill} />
        </View>
        {to ? <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[styles.center, script, s.to]}>For {to}</Text> : null}
        {note ? <Text allowFontScaling={false} lineBreakStrategyIOS="push-out" style={[styles.center, script, s.note]}>{note}</Text> : null}
        <View style={[styles.passage, { gap: s.rim }]}>
          <Text allowFontScaling={false} lineBreakStrategyIOS="push-out" style={[styles.center, styles.verse, s.verse, { color: paper.soft }]}>{verse || ' '}</Text>
          <Text allowFontScaling={false} style={[styles.center, styles.reference, s.reference, { color: paper.soft }]}>{reference}</Text>
        </View>
        {from ? <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={[styles.center, script, s.note]}>With love, {from}</Text> : null}
        <Text allowFontScaling={false} style={[styles.center, styles.brand, s.brand, { color: paper.soft }]}>SayHallelujah</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, borderWidth: size.hairline },
  window: { flex: 1, alignItems: 'center', alignSelf: 'center', borderWidth: size.hairline },
  fill: { flex: 1 },
  center: { textAlign: 'center', flexShrink: 0 },
  passage: { flexShrink: 0 },
  verse: { fontFamily: fonts.reading },
  reference: { fontFamily: fonts.sansSemibold },
  brand: { fontFamily: fonts.sansSemibold, letterSpacing: 1, textTransform: 'uppercase' },
});
