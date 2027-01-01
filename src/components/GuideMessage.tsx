import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { passageText, usePassage } from '@/bible/queries';
import { refLabel } from '@/data/books';
import { planById, planLength } from '@/data/plans';
import { sessionById } from '@/data/prayers';
import { showMenu } from '@/lib/pick';
import { showToast } from '@/lib/toast';
import { fetchCircles } from '@/services/circles';
import { actions, useApp, type ChatMessage, type GuideVerse } from '@/store/app';
import { colors, radius, size, space } from '@/theme';
import { Card } from './Controls';
import { HelpLine } from './HelpLine';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { PillButton } from './PillButton';
import { Press } from './Press';
import { SafetyNumbers } from './SafetyNumbers';
import { SessionRow } from './SessionRow';
import { T } from './T';

/** Longer passages end with dots. A tap opens the whole chapter. */
const MAX_VERSE_LINES = 6;

/** The exact words from the Bible on this phone. Shows nothing if the guide named a passage that doesn't exist. */
function VerseCard({ verse }: { verse: GuideVerse }) {
  const version = useApp((s) => s.version);
  const { data } = usePassage(version, verse);
  if (!data?.length) return null;
  const open = () => {
    actions.setLastRead(verse.book, verse.chapter);
    router.push('/bible');
  };
  return (
    <Card onPress={open} label={`${refLabel(verse)}. ${passageText(data)}. Opens the chapter`} style={styles.verse}>
      <T variant="quote" numberOfLines={MAX_VERSE_LINES}>{passageText(data)}</T>
      <T variant="sub" color={colors.accentText}>{refLabel(verse)} · {version}</T>
    </Card>
  );
}

const shareWithCircle = async (prayer: string) => {
  try {
    const circles = await fetchCircles();
    showMenu('Share with a circle', [
      ...circles.map(({ id, name }) => ({ label: name, run: () => router.push({ pathname: '/circle/post', params: { id, name, draft: prayer } }) })),
      { label: 'Start a new circle', run: () => router.push('/circle/new') },
    ]);
  } catch {
    showToast('Could not reach your circles. Try again soon.', { icon: 'people' });
  }
};

function PrayerCard({ prayer }: { prayer: string }) {
  const [saved, setSaved] = useState(false);
  const save = () => {
    actions.addMyPrayer(prayer);
    setSaved(true);
    showToast('Saved to your prayers', { icon: 'hands' });
  };
  return (
    <View style={styles.prayer}>
      <T variant="label" color={colors.accentText}>A prayer for you to say</T>
      <T variant="reading">{prayer}</T>
      <View style={styles.actions}>
        <PillButton icon={saved ? 'check' : 'bookmark'} label={saved ? 'Saved' : 'Save'} onPress={saved ? () => undefined : save} />
        <PillButton icon="people" label="Share with a circle" onPress={() => shareWithCircle(prayer)} />
      </View>
    </View>
  );
}

/** A plan or prayer from the app that fits what the person said. */
function Suggestion({ id }: { id: string }) {
  const [kind, key = ''] = id.split(':');
  const session = kind === 'session' ? sessionById(key) : undefined;
  if (session) return <Card style={styles.suggestion}><SessionRow session={session} detail={`${session.minutes} min · ${session.subtitle}`} /></Card>;
  const plan = kind === 'plan' ? planById(key) : undefined;
  if (!plan) return null;
  return (
    <Card style={styles.suggestion}>
      <Press accessibilityRole="button" accessibilityLabel={`${plan.title}, open plan`} onPress={() => router.push(`/plan/${plan.id}`)} style={styles.row}>
        <Photo name={plan.photo} radius={radius.sm} style={styles.thumb} />
        <View style={styles.flex}>
          <T variant="headline">{plan.title}</T>
          <T variant="sub" color={colors.muted}>{planLength(plan)}-day reading plan</T>
        </View>
        <Icon name="chevronRight" color={colors.muted} size={size.iconSmall} />
      </Press>
    </Card>
  );
}

const report = (text: string) =>
  Linking.openURL(`mailto:help@sayhallelujah.app?subject=${encodeURIComponent('A guide answer to check')}&body=${encodeURIComponent(`What was wrong with this answer?\n\n\n---\n${text}`)}`).catch(() =>
    showToast('Email help@sayhallelujah.app and we will look at it', { icon: 'mail' }),
  );

/** One message, from the person or from the guide. */
export function GuideMessage({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <View style={styles.mine}>
        <T variant="body" color={colors.onInk}>{message.text}</T>
      </View>
    );
  }
  return (
    <View style={styles.answer}>
      {message.urgent === 'self_harm' ? <HelpLine light /> : null}
      <T variant="reading" selectable>{message.text}</T>
      {message.urgent === 'danger' ? <SafetyNumbers /> : null}
      {message.verses?.map((verse) => <VerseCard key={refLabel(verse)} verse={verse} />)}
      {message.prayer ? <PrayerCard prayer={message.prayer} /> : null}
      {message.suggest ? <Suggestion id={message.suggest} /> : null}
      <Press accessibilityRole="button" accessibilityLabel="Report this answer" hitSlop={space.md} onPress={() => report(message.text)} style={styles.report}>
        <T variant="caption" color={colors.muted}>Something wrong? Tell us</T>
      </Press>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  mine: { alignSelf: 'flex-end', maxWidth: '85%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.md, borderBottomRightRadius: space.xs, backgroundColor: colors.ink },
  answer: { gap: space.md },
  verse: { gap: space.sm },
  prayer: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.accentSoft },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  suggestion: { paddingVertical: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  thumb: { width: size.thumb, height: size.thumb },
  report: { alignSelf: 'flex-start' },
});
