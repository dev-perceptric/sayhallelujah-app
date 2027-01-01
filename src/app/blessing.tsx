import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Arch } from '@/components/Arch';
import { BlessingCard } from '@/components/BlessingCard';
import { Button } from '@/components/Button';
import { Chip, ChipRow, Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { PillButton } from '@/components/PillButton';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel } from '@/data/books';
import type { PhotoKey } from '@/data/photos';
import { BLESSING_PHOTOS, BLESSING_PIXELS, BLESSING_SHAPE, holyOccasion, OCCASIONS, standalone, type Occasion } from '@/lib/blessings';
import { blessingLink, linkPageWorks } from '@/lib/blessingLink';
import { todayKey } from '@/lib/dates';
import { holyDayOn, holyDaySoon } from '@/lib/holyDays';
import { shareLink, shareText } from '@/services/shareText';
import { shareViewAsImage } from '@/services/shareImage';
import { useApp } from '@/store/app';
import { colors, fonts, radius, size, space, type } from '@/theme';

const MAX_NAME = 24;
const MAX_NOTE = 140;
/** The card takes at most this much of the screen, so the fields below it stay in view. */
const CARD_SHARE = 0.46;

/** Write a card for someone: pick the moment, add a few words, and send it as a link or a picture. */
export default function Blessing() {
  const params = useLocalSearchParams<{ day?: string }>();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const version = useApp((s) => s.version);
  const displayName = useApp((s) => s.displayName);
  const holyDay = params.day ? holyDayOn(params.day) : holyDaySoon(todayKey());
  const occasions = holyDay ? [holyOccasion(holyDay), ...OCCASIONS] : OCCASIONS;

  const [occasion, setOccasion] = useState<Occasion>(() => (params.day ? occasions[0] : OCCASIONS[0]) ?? OCCASIONS[0]!);
  const [photo, setPhoto] = useState<PhotoKey>(occasion.photo);
  const [verseIndex, setVerseIndex] = useState(0);
  const [to, setTo] = useState('');
  const [note, setNote] = useState(occasion.note);
  const [from, setFrom] = useState(displayName);
  const [busy, setBusy] = useState(false);
  const card = useRef<ComponentRef<typeof View>>(null);

  const passage = occasion.verses[verseIndex % occasion.verses.length]!;
  const { data } = usePassage(version, passage);
  const verse = standalone(passageText(data));
  const reference = `${refLabel(passage)} · ${version}`;
  const width = Math.min(window.width - space.xl - space.xl, (window.height * CARD_SHARE) / BLESSING_SHAPE);
  const choices = [occasion.photo, ...BLESSING_PHOTOS.filter((key) => key !== occasion.photo)];

  const choose = (next: Occasion) => {
    // Words the person wrote themselves stay when they try another card.
    if (!note.trim() || note === occasion.note) setNote(next.note);
    setOccasion(next);
    setPhoto(next.photo);
    setVerseIndex(0);
  };

  const sendText = () =>
    shareText([to.trim() && `For ${to.trim()}`, note.trim(), `"${verse}" ${refLabel(passage)}`, from.trim() && `With love, ${from.trim()}`, 'sayhallelujah.app'].filter(Boolean).join('\n\n'));

  const sendPicture = async () => {
    if (!card.current || !verse) return;
    const shared = await shareViewAsImage(card.current, BLESSING_PIXELS, 'Send a blessing');
    if (!shared) await sendText();
  };

  /** The link opens the card in any browser. If that page can't be reached, the card still goes out as a picture. */
  const sendLink = async () => {
    if (!(await linkPageWorks(occasion.id))) return sendPicture();
    return shareLink(blessingLink({ occasion: occasion.id, photo, to: to.trim(), note: note.trim(), from: from.trim(), passage, version }));
  };

  const run = async (task: () => Promise<void>) => {
    Haptics.selectionAsync();
    setBusy(true);
    try {
      await task();
    } catch {
      Alert.alert('Could not send the card', 'Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ headerLeft: () => <HeaderText label="Close" onPress={() => router.back()} /> }} />
      <Screen automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled">
        <View style={[styles.card, { width }]}>
          <View ref={card} collapsable={false}>
            <BlessingCard width={width} paper={occasion.paper} photo={photo} to={to.trim()} note={note.trim()} from={from.trim()} verse={verse} reference={reference} />
          </View>
        </View>

        <ChipRow scroll>
          {occasions.map((item) => (
            <Chip key={item.id} label={item.label} selected={item.id === occasion.id} onPress={() => choose(item)} />
          ))}
        </ChipRow>

        <View style={styles.names}>
          <Field label="For" value={to} onChange={setTo} placeholder="Their name" max={MAX_NAME} />
          <Field label="From" value={from} onChange={setFrom} placeholder="Your name" max={MAX_NAME} />
        </View>
        <Field label="Your note" value={note} onChange={setNote} placeholder="A few kind words" max={MAX_NOTE} multiline />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rail} contentContainerStyle={styles.photos} accessibilityRole="radiogroup" accessibilityLabel="Photo">
          {choices.map((key, index) => (
            <Press
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={`Photo ${index + 1}`}
              accessibilityState={{ selected: key === photo }}
              onPress={() => {
                Haptics.selectionAsync();
                setPhoto(key);
              }}
              style={[styles.choice, key === photo && styles.choiceOn]}>
              <Arch photo={key} width={size.touch} height={size.thumb} />
            </Press>
          ))}
        </ScrollView>

        <View style={styles.more}>
          <PillButton icon="refresh" label="Another verse" onPress={() => setVerseIndex((index) => index + 1)} />
          <PillButton icon="share" label="Send as a picture" onPress={() => run(sendPicture)} />
        </View>
      </Screen>
      <View style={[styles.foot, { paddingBottom: insets.bottom + space.md }]}>
        <Button label={busy ? 'One moment…' : 'Send card'} icon="share" variant="ink" disabled={busy || !verse} onPress={() => run(sendLink)} />
      </View>
    </View>
  );
}

type FieldProps = { label: string; value: string; onChange: (value: string) => void; placeholder: string; max: number; multiline?: boolean };

function Field({ label, value, onChange, placeholder, max, multiline }: FieldProps) {
  return (
    <View style={multiline ? null : styles.flex}>
      <T variant="label" color={colors.muted} style={styles.fieldLabel}>{label}</T>
      <TextInput
        value={value}
        onChangeText={(next) => onChange(next.replace(/\n/g, ' '))}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        maxLength={max}
        multiline={multiline}
        submitBehavior="blurAndSubmit"
        returnKeyType="done"
        accessibilityLabel={label}
        style={[styles.input, multiline && styles.inputTall]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  flex: { flex: 1 },
  card: { alignSelf: 'center', borderRadius: radius.xs, overflow: 'hidden', boxShadow: '0 10px 28px rgba(29,26,16,0.18)' },
  rail: { flexGrow: 0, marginHorizontal: -space.lg },
  photos: { paddingHorizontal: space.lg, gap: space.xs },
  choice: { padding: space.xs, borderRadius: radius.xs, borderTopLeftRadius: size.iconLarge, borderTopRightRadius: size.iconLarge, borderWidth: size.border, borderColor: 'transparent' },
  choiceOn: { borderColor: colors.ink },
  names: { flexDirection: 'row', gap: space.md },
  fieldLabel: { marginBottom: space.xs },
  input: { minHeight: size.touch, borderRadius: radius.sm, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.card, paddingHorizontal: space.md, paddingVertical: space.sm, fontFamily: fonts.sans, fontSize: type.body.fontSize, color: colors.ink },
  inputTall: { minHeight: size.step, textAlignVertical: 'top' },
  more: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  foot: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, backgroundColor: colors.cream },
});
