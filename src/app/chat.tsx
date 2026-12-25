import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Controls';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { chapterLabel, refLabel, type PassageRef } from '@/data/books';
import { DEFAULT_STARTERS, SAMPLE, STARTERS } from '@/data/chat';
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

/** A passage from the Bible on this phone, in the person's version, so the words are always real scripture. */
function Passage({ passage }: { passage: PassageRef }) {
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
      {text ? <T variant="quote">{text}</T> : null}
      <View style={styles.passageFoot}>
        <T variant="sub" color={colors.sageText} style={styles.semibold}>{label} · {version}</T>
        <Icon name="chevronRight" size={size.iconSmall} color={colors.sageText} />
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
  return (
    <View style={styles.answer}>
      {chatParts(text).map((part, index) => {
        if (part.kind === 'passage') return <Passage key={index} passage={part.passage} />;
        if (part.kind === 'help') return <HelpCard key={index} />;
        return <T key={index} selectable>{part.text}</T>;
      })}
    </View>
  );
}

function Sample() {
  return (
    <View style={styles.sample}>
      <T variant="title" accessibilityRole="header">What is on your heart?</T>
      <T variant="callout" color={colors.muted}>{"Ask about the Bible, or share what you're going through. Here's an example:"}</T>
      <Question text={SAMPLE.question} />
      <Answer text={SAMPLE.answer} />
    </View>
  );
}

/** Asks before anything is sent to the AI, which Apple also requires. */
function Agreement() {
  return (
    <View style={styles.agreement}>
      <T variant="headline">Before you ask</T>
      <T variant="callout">
        {"The answers are written by Claude, an AI made by Anthropic. Your messages here go through our server to Anthropic so it can answer. It's best to leave out full names and other private details."}
      </T>
      <T variant="callout">AI can make mistakes, so check what matters with your Bible, and with a pastor, doctor or counselor.</T>
      <T variant="callout">We save this chat only on your phone, and you can clear it any time.</T>
      <Button label="Agree and start" onPress={actions.agreeToChat} />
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
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const lastQuestionY = useRef(0);

  const lastQuestion = messages.findLast((message) => message.role === 'user');
  const unanswered = !waiting && messages.at(-1)?.role === 'user';
  const ready = Boolean(draft.trim()) && !waiting;
  const picked = TOPICS.filter((topic) => topics.includes(topic)).map((topic) => STARTERS[topic]);
  const starters = (picked.length > 0 ? picked : DEFAULT_STARTERS).slice(0, MAX_STARTERS);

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

  const ask = (text: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    actions.addQuestion(text);
    setDraft('');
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
      keyboardVerticalOffset={headerHeight - insets.bottom}>
      <Stack.Screen
        options={{
          headerRight: () =>
            messages.length > 0 ? (
              <Press accessibilityRole="button" accessibilityLabel="Clear this chat" onPress={clear} style={styles.headerBtn}>
                <Icon name="trash" />
              </Press>
            ) : null,
        }}
      />
      <Screen
        ref={scroller}
        keyboardShouldPersistTaps="handled"
        contentStyle={styles.content}
        // Keeps the newest question at the top, so its answer reads from the start.
        onContentSizeChange={() => {
          if (messages.length > 0) scroller.current?.scrollTo({ y: lastQuestionY.current - space.lg, animated: true });
        }}>
        {messages.length === 0 ? <Sample /> : null}
        {agreed ? null : <Agreement />}
        {agreed && messages.length === 0 ? (
          <View style={styles.starters}>
            {starters.map((starter) => (
              <Press key={starter} accessibilityRole="button" onPress={() => ask(starter)} style={styles.starter}>
                <T variant="sub" style={styles.semibold}>{starter}</T>
              </Press>
            ))}
          </View>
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
  semibold: { fontFamily: fonts.sansSemibold },
  center: { alignSelf: 'center' },
  headerBtn: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  sample: { gap: space.lg },
  question: { alignSelf: 'flex-end', maxWidth: '85%', paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.md, borderBottomRightRadius: space.xs, backgroundColor: colors.ink },
  answer: { gap: space.md },
  passage: { gap: space.sm, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  passageFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  help: { gap: space.xs, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.peach },
  agreement: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.sageSoft },
  starters: { alignItems: 'flex-start', gap: space.sm },
  starter: { minHeight: size.touch, justifyContent: 'center', paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.md, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.card },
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
