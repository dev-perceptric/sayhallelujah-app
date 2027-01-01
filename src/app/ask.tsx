import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Chip, Screen } from '@/components/Controls';
import { GuideMessage } from '@/components/GuideMessage';
import { HeaderText } from '@/components/HeaderText';
import { HelpLine } from '@/components/HelpLine';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { showMenu } from '@/lib/pick';
import { soundsAtRisk } from '@/lib/urgentWords';
import { askGuide, type AskProblem } from '@/services/ask';
import { LINKS, openLink, useHasPlus } from '@/services/purchases';
import { actions, getState, useApp } from '@/store/app';
import { alpha, colors, fonts, radius, size, space, type } from '@/theme';

const MAX_LENGTH = 1000;
const MAX_INPUT_HEIGHT = 120;
/** Starts counting down out loud when this few questions are left. */
const SAY_LEFT = 3;

const STARTERS = ["I'm anxious tonight", 'Help me pray for someone I love', 'What does Psalm 23 mean?', "I can't sleep", 'How do I start praying?'] as const;

const PROBLEMS: Record<Exclude<AskProblem, 'limit'>, string> = {
  busy: "Lots of people are asking right now. Please try again a little later. Your prayers and the Bible are here any time.",
  off: 'The guide is resting right now. Your prayers and the Bible are here any time.',
  failed: "That didn't go through. Check your connection and try again. Your question is still here, and it didn't count toward today.",
};

/** Shown once, before the first message. Apple asks for a clear yes before anything goes to an outside AI company. */
function Agree() {
  return (
    <Screen>
      <T variant="title">A guide for your questions and prayers</T>
      <T variant="body">{"Ask about a verse, or share what's on your heart. You'll get a short answer, Bible verses that fit, and help putting a prayer into words."}</T>
      <View style={styles.facts}>
        <T variant="headline">Before you start</T>
        <T variant="callout">{"This is an AI, which means a computer program writes the answers. It can make mistakes. It isn't God, a pastor, a counselor or a doctor."}</T>
        <T variant="callout">Your messages go through our server to OpenAI, an outside company whose AI writes the answers. It also gets a scrambled code in place of your account, so it can spot misuse. Try to leave out full names and private details.</T>
        <T variant="callout">{"OpenAI doesn't train its AI on your messages, and usually deletes them within 30 days. We don't save them on our server. Your chat stays on this phone, and you can clear it any time."}</T>
      </View>
      <Button label="Agree and start" variant="accent" onPress={actions.agreeToChat} />
      <Button label="Not now" variant="ghost" onPress={() => router.back()} />
      <Press accessibilityRole="link" onPress={() => openLink(LINKS.privacy)} style={styles.center}>
        <T variant="sub" color={colors.accentText}>Read our privacy policy</T>
      </Press>
    </Screen>
  );
}

function LimitCard() {
  const subscribed = useHasPlus();
  return (
    <View style={styles.facts}>
      <T variant="headline">{"That's today's questions"}</T>
      <T variant="callout">{subscribed ? 'You can ask more tomorrow. Your prayers, plans and the Bible are here any time.' : 'You can ask more tomorrow, or get more every day with Plus. Your prayers, plans and the Bible are here any time.'}</T>
      {subscribed ? null : <Button label="See Plus" variant="ink" onPress={() => router.push('/paywall')} />}
    </View>
  );
}

const clear = () => showMenu('Clear this chat? It only lives on this phone.', [{ label: 'Clear chat', destructive: true, run: actions.clearChat }]);

export default function Ask() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const insets = useSafeAreaInsets();
  const agreed = useApp((s) => s.chatAgreed);
  const chat = useApp((s) => s.chat);
  const subscribed = useHasPlus();
  const [draft, setDraft] = useState(q ?? '');
  const [waiting, setWaiting] = useState(false);
  const [problem, setProblem] = useState<AskProblem | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [atRisk, setAtRisk] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  const questionY = useRef(0);
  const lastQuestion = chat.findLast((message) => message.role === 'user')?.id;

  /** Puts the newest question at the top, so a long answer starts at its first line. */
  const showNewest = () => {
    if (problem) scroller.current?.scrollToEnd({ animated: true });
    else scroller.current?.scrollTo({ y: questionY.current - space.lg, animated: true });
  };
  const placeQuestion = (event: LayoutChangeEvent) => {
    questionY.current = event.nativeEvent.layout.y;
    showNewest();
  };

  const send = async (words: string) => {
    const text = words.trim();
    if (!text || waiting) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setProblem(null);
    setAtRisk(soundsAtRisk(text));
    setDraft('');
    setWaiting(true);
    const id = actions.addChat({ role: 'user', text });
    const answer = await askGuide(getState().chat);
    setWaiting(false);
    // Cleared or deleted while waiting, so the answer has nowhere to go.
    if (!getState().chat.some((message) => message.id === id)) return;
    if ('error' in answer) {
      actions.removeChat(id);
      setDraft(text);
      setProblem(answer.error);
      return;
    }
    const { reply, urgent, verses, prayer, suggest } = answer;
    actions.addChat({ role: 'assistant', text: reply, urgent, verses, prayer, suggest });
    setLeft(answer.left);
    // The answer now carries the help line itself.
    if (urgent === 'self_harm') setAtRisk(false);
  };

  if (!agreed) return <Agree />;

  return (
    <View ref={frame} style={styles.flex} onLayout={() => frame.current?.measureInWindow((_x, y) => setTop(y))}>
      <Stack.Screen options={{ headerRight: () => (chat.length > 0 ? <HeaderText label="Clear" disabled={waiting} onPress={clear} /> : null) }} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={top}>
        <ScrollView
          ref={scroller}
          style={styles.flex}
          contentContainerStyle={styles.messages}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={showNewest}>
          {chat.length === 0 && !problem ? (
            <View style={styles.welcome}>
              <T variant="title">{"What's on your heart?"}</T>
              <T variant="body" color={colors.muted}>{"Ask a question, or share what you're going through."}</T>
              <View style={styles.starters}>
                {STARTERS.map((starter) => <Chip key={starter} label={starter} onPress={() => send(starter)} />)}
              </View>
            </View>
          ) : null}
          {chat.map((message) => (
            <View key={message.id} onLayout={message.id === lastQuestion ? placeQuestion : undefined}>
              <GuideMessage message={message} />
            </View>
          ))}
          {atRisk ? <HelpLine light /> : null}
          {waiting ? (
            <View style={styles.waiting} accessibilityLiveRegion="polite">
              <ActivityIndicator color={colors.accentText} />
              <T variant="sub" color={colors.muted}>Finding the right words...</T>
            </View>
          ) : null}
          {problem === 'limit' ? <LimitCard /> : null}
          {problem && problem !== 'limit' ? <View style={styles.facts}><T variant="callout">{PROBLEMS[problem]}</T></View> : null}
          {problem ? <T variant="sub" color={colors.muted}>If you&apos;re thinking about hurting yourself, call or text 988 in the US, any time. If anyone is in danger, call 911 or your local emergency number.</T> : null}
        </ScrollView>

        <View style={[styles.composer, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
          <View style={styles.field}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Ask, or share what's on your heart"
              placeholderTextColor={colors.muted}
              multiline
              maxLength={MAX_LENGTH}
              accessibilityLabel="Your message"
              style={styles.input}
            />
            <Press
              accessibilityRole="button"
              accessibilityLabel="Send"
              accessibilityState={{ disabled: !draft.trim() || waiting }}
              disabled={!draft.trim() || waiting}
              onPress={() => send(draft)}
              style={[styles.send, (!draft.trim() || waiting) && styles.sendOff]}>
              <Icon name="send" color={colors.onInk} weight="semibold" />
            </Press>
          </View>
          <T variant="caption" color={colors.muted} center>
            {!subscribed && left !== null && left <= SAY_LEFT ? `${left} ${left === 1 ? 'question' : 'questions'} left today · ` : ''}AI can make mistakes, so check it with your Bible.
          </T>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', minHeight: size.touch, justifyContent: 'center' },
  facts: { gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  messages: { flexGrow: 1, padding: space.lg, gap: space.xl },
  welcome: { flexGrow: 1, justifyContent: 'center', gap: space.md },
  starters: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm },
  waiting: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  composer: { gap: space.sm, paddingHorizontal: space.lg, paddingTop: space.sm, backgroundColor: colors.page },
  field: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, padding: space.xs, borderRadius: radius.lg, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.card },
  input: { flex: 1, minHeight: size.touch, maxHeight: MAX_INPUT_HEIGHT, paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.md, fontFamily: fonts.sans, fontSize: type.body.fontSize, color: colors.ink },
  send: { width: size.touch, height: size.touch, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  sendOff: { opacity: alpha.faint },
});
