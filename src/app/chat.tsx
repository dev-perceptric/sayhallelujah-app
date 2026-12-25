import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Controls';
import { DropIn, DropWords } from '@/components/DropIn';
import { Icon, type IconName } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { chapterLabel, refLabel, type PassageRef } from '@/data/books';
import { DEFAULT_TOPICS, SAMPLE, STARTERS, VERSE_PHOTOS } from '@/data/chat';
import { TOPICS } from '@/data/verses';
import { chatParts } from '@/lib/chatParts';
import { askBible, ChatError } from '@/services/chat';
import { LINKS, openLink } from '@/services/purchases';
import { actions, getState, useApp } from '@/store/app';
import { alpha, colors, fonts, radius, size, space, type } from '@/theme';

const MAX_LENGTH = 1000;
const MAX_STARTERS = 4;
/** The question box grows with the text up to this height, then scrolls. */
const MAX_INPUT_HEIGHT = 120;

const callHelp = () => Linking.openURL('tel:988');

/**
 * A passage from the Bible on this phone, in the person's version, so the words are always real scripture.
 * `scenic` adds a photo on top, and the same verse always gets the same one.
 */
function Passage({ passage, scenic }: { passage: PassageRef; scenic?: boolean }) {
  const version = useApp((s) => s.version);
  const wholeChapter = passage.from === 0;
  const { data } = usePassage(version, wholeChapter ? undefined : passage);
  if (!wholeChapter && data?.length === 0) return null;

  const label = wholeChapter ? chapterLabel(passage.book, passage.chapter) : refLabel(passage);
  const text = passageText(data);
  const open = () => {
    if (wholeChapter) {
      actions.setLastRead(passage.book, passage.chapter);
      router.dismissTo('/bible');
      return;
    }
    router.push({ pathname: '/verse', params: { b: passage.book, c: passage.chapter, v: passage.from, read: 1 } });
  };

  return (
    <Press accessibilityRole="button" accessibilityLabel={`${label}. ${text}`} accessibilityHint="Opens it to save, share or read more" onPress={open} style={styles.passage}>
      {scenic ? <Photo name={VERSE_PHOTOS[(passage.chapter + passage.from) % VERSE_PHOTOS.length]!} style={styles.scene} /> : null}
      <View style={styles.passageBody}>
        {text ? <T variant={scenic ? 'verse' : 'quote'}>{text}</T> : null}
        <View style={styles.passageFoot}>
          <T variant="sub" color={colors.sageText} style={styles.semibold}>{label} · {version}</T>
          <Icon name="chevronRight" size={size.iconSmall} color={colors.sageText} />
        </View>
      </View>
    </Press>
  );
}

function HelpCard() {
  return (
    <Press accessibilityRole="button" accessibilityHint="Calls 988" onPress={callHelp} style={styles.help}>
      <T variant="headline">Talk to someone now</T>
      <T variant="sub">In the US, you can call or text 988 any time, day or night. Tap here to call. In other countries, your local emergency number can help.</T>
    </Press>
  );
}

function Question({ text }: { text: string }) {
  return (
    <View style={styles.question}>
      <T color={colors.onInk}>{text}</T>
    </View>
  );
}

function Answer({ text }: { text: string }) {
  const parts = chatParts(text);
  const main = parts.findIndex((part) => part.kind === 'passage');
  return (
    <View style={styles.answer}>
      {parts.map((part, index) => {
        if (part.kind === 'passage') return <Passage key={index} passage={part.passage} scenic={index === main} />;
        if (part.kind === 'help') return <HelpCard key={index} />;
        return <T key={index} selectable>{part.text}</T>;
      })}
    </View>
  );
}

function Hero() {
  return (
    <Photo name="bible" scrim="full" drift style={styles.hero}>
      <DropWords text="What is on your heart?" variant="largeTitle" color={colors.white} />
      <DropIn order={3}>
        <T variant="callout" color={colors.white}>{"Ask about the Bible, or share what you're going through."}</T>
      </DropIn>
    </Photo>
  );
}

function Sample() {
  return (
    <View style={styles.sample}>
      <T variant="label" color={colors.muted}>An example</T>
      <Question text={SAMPLE.question} />
      <Answer text={SAMPLE.answer} />
    </View>
  );
}

const NOTES: readonly { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'sparkle',
    title: 'An AI writes the answers',
    text: "It's Claude, made by Anthropic. Your messages here go through our server to Anthropic so it can answer. It's best to leave out full names and other private details.",
  },
  {
    icon: 'book',
    title: 'It can make mistakes',
    text: 'Check what matters with your Bible, and with a pastor, doctor or counselor.',
  },
  {
    icon: 'lock',
    title: 'We save this chat only on your phone',
    text: "You can clear it any time. Anthropic may keep the messages it answers for up to 30 days, and our privacy policy explains more.",
  },
];

/** Asks before anything is sent to the AI, which Apple also requires. */
function Agreement({ onAgree }: { onAgree: () => void }) {
  return (
    <View style={styles.agreement}>
      <T variant="headline">Before you ask</T>
      {NOTES.map((note) => (
        <View key={note.title} style={styles.note}>
          <View style={styles.noteIcon}><Icon name={note.icon} color={colors.sageText} /></View>
          <View style={styles.flex}>
            <T variant="callout" style={styles.semibold}>{note.title}</T>
            <T variant="sub">{note.text}</T>
          </View>
        </View>
      ))}
      <Button label="Agree and start" onPress={onAgree} />
      <Press accessibilityRole="link" onPress={() => openLink(LINKS.privacy)} hitSlop={space.sm} style={styles.center}>
        <T variant="sub" color={colors.sageText}>Privacy policy</T>
      </Press>
    </View>
  );
}

export default function Chat() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const messages = useApp((s) => s.chat);
  const agreed = useApp((s) => s.chatAgreed);
  const topics = useApp((s) => s.topics);
  const [draft, setDraft] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  /** True once the welcome photo has scrolled up out of the header's way. */
  const [pastPhoto, setPastPhoto] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastQuestionY = useRef(0);

  const lastQuestion = messages.findLast((message) => message.role === 'user');
  const unanswered = !waiting && messages.at(-1)?.role === 'user';
  const ready = Boolean(draft.trim()) && !waiting;
  const welcome = messages.length === 0;
  const overPhoto = welcome && !pastPhoto;
  const picked = TOPICS.filter((topic) => topics.includes(topic));
  const starters = [...new Set([...picked, ...DEFAULT_TOPICS])].slice(0, MAX_STARTERS).map((topic) => STARTERS[topic]);

  const send = async () => {
    setWaiting(true);
    setProblem(null);
    try {
      actions.addAnswer(await askBible(getState().chat));
    } catch (error) {
      setProblem(error instanceof ChatError ? error.message : 'Something went wrong. Please try again.');
    }
    setWaiting(false);
  };

  const agree = () => {
    actions.agreeToChat();
    setPastPhoto(false);
  };

  const ask = (text: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.addQuestion(text);
    setDraft('');
    setPastPhoto(false);
    send();
  };

  const clear = () =>
    Alert.alert('Clear this chat?', "It comes off this phone, and you can't undo it.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: actions.clearChat },
    ]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      // The box already leaves room for the home indicator, which the keyboard covers.
      // On the welcome photo the header floats, so the screen starts at the very top.
      keyboardVerticalOffset={(welcome ? 0 : headerHeight) - insets.bottom}>
      <Stack.Screen
        options={{
          title: overPhoto ? '' : 'Ask the Bible',
          headerTransparent: welcome,
          headerStyle: { backgroundColor: overPhoto ? 'transparent' : colors.cream },
          headerTintColor: overPhoto ? colors.white : colors.ink,
          headerRight: () =>
            welcome ? null : (
              <Press accessibilityRole="button" accessibilityLabel="Clear this chat" onPress={clear} style={styles.headerBtn}>
                <Icon name="trash" />
              </Press>
            ),
        }}
      />
      <Screen
        // A fresh scroll view for each step, so the next one always starts at the top.
        key={welcome ? `welcome-${agreed}` : 'chat'}
        ref={scroller}
        onScroll={(event) => setPastPhoto(welcome && event.nativeEvent.contentOffset.y > size.planHeader - space.xxl - headerHeight)}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior={welcome ? 'never' : 'automatic'}
        keyboardShouldPersistTaps="handled"
        contentStyle={welcome ? styles.welcome : styles.content}
        // Keeps the newest question at the top, so its answer reads from the start.
        onContentSizeChange={() => {
          if (!welcome) scroller.current?.scrollTo({ y: lastQuestionY.current - space.lg, animated: true });
        }}>
        {welcome ? (
          <>
            <Hero />
            <View style={[styles.sheet, !agreed && { paddingBottom: insets.bottom + space.xl }]}>
              {agreed ? (
                <View style={styles.starters}>
                  {starters.map(({ question, photo }, index) => (
                    <DropIn key={question} order={index} style={styles.starterCell}>
                      <Press accessibilityRole="button" onPress={() => ask(question)} style={styles.starter}>
                        <Photo name={photo} style={styles.starterPhoto} />
                        <T variant="callout" style={styles.starterText}>{question}</T>
                      </Press>
                    </DropIn>
                  ))}
                </View>
              ) : (
                <>
                  <Sample />
                  <Agreement onAgree={agree} />
                </>
              )}
            </View>
          </>
        ) : null}

        {messages.map((message) => (
          <View
            key={message.id}
            onLayout={(event) => {
              if (message.id === lastQuestion?.id) lastQuestionY.current = event.nativeEvent.layout.y;
            }}>
            {message.role === 'user' ? <Question text={message.text} /> : <Answer text={message.text} />}
          </View>
        ))}
        {waiting ? (
          <View accessibilityLiveRegion="polite" style={styles.waiting}>
            <ActivityIndicator color={colors.muted} />
            <T variant="sub" color={colors.muted}>Finding the right verses…</T>
          </View>
        ) : null}
        {unanswered ? (
          <View accessibilityLiveRegion="polite" style={styles.problem}>
            <T variant="callout">{problem ?? "This one didn't get an answer yet."}</T>
            <Button label="Try again" variant="outline" icon="refresh" onPress={send} />
          </View>
        ) : null}
      </Screen>

      {agreed ? (
        <View style={[styles.composer, { paddingBottom: insets.bottom + space.sm }]}>
          <View style={styles.inputRow}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Ask a question or share a worry"
              placeholderTextColor={colors.muted}
              multiline
              maxLength={MAX_LENGTH}
              accessibilityLabel="Your question"
              style={styles.input}
            />
            <Press
              accessibilityRole="button"
              accessibilityLabel="Send"
              accessibilityState={{ disabled: !ready }}
              disabled={!ready}
              onPress={() => ask(draft.trim())}
              style={[styles.send, !ready && styles.sendOff]}>
              <Icon name="send" color={colors.onInk} weight="semibold" />
            </Press>
          </View>
          <Press accessibilityRole="button" accessibilityHint="Calls 988" onPress={callHelp} hitSlop={space.sm} style={styles.center}>
            <T variant="caption" color={colors.muted} center>AI can make mistakes. In crisis in the US? Call or text 988.</T>
          </Press>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { gap: space.lg },
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  center: { alignSelf: 'center' },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  sample: { gap: space.lg },
  question: { alignSelf: 'flex-end', maxWidth: '85%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.md, borderBottomRightRadius: space.xs, backgroundColor: colors.ink },
  answer: { gap: space.md },
  passage: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.card },
  passageBody: { gap: space.sm, padding: space.lg },
  scene: { height: size.tileWidth },
  passageFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  help: { gap: space.xs, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.peach },
  agreement: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.sageSoft },
  note: { flexDirection: 'row', gap: space.md },
  noteIcon: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.card },
  welcome: { padding: 0, paddingBottom: 0, gap: 0 },
  hero: { minHeight: size.planHeader, padding: space.xl, paddingTop: size.banner, paddingBottom: space.huge, justifyContent: 'flex-end', gap: space.xs },
  sheet: { marginTop: -space.xxl, padding: space.lg, paddingTop: space.xl, gap: space.xl, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, backgroundColor: colors.cream },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md },
  starterCell: { flexGrow: 1, flexBasis: '45%' },
  starter: { flex: 1, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.card },
  starterPhoto: { height: size.banner },
  starterText: { padding: space.md, fontFamily: fonts.sansSemibold },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  problem: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.peach },
  composer: { gap: space.sm, paddingTop: space.sm, paddingHorizontal: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, backgroundColor: colors.cream },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  input: {
    flex: 1,
    minHeight: size.touch,
    maxHeight: MAX_INPUT_HEIGHT,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: size.hairline,
    borderColor: colors.line,
    backgroundColor: colors.card,
    fontFamily: fonts.sans,
    fontSize: type.body.fontSize,
    color: colors.ink,
  },
  send: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  sendOff: { opacity: alpha.faint },
});
