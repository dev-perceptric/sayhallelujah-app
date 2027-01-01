import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { passageText, usePassage } from '@/bible/queries';
import { Button } from '@/components/Button';
import { Progress } from '@/components/Controls';
import { revealIn } from '@/components/Dropdown';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { refLabel, type PassageRef } from '@/data/books';
import type { Quiz } from '@/data/quizzes';
import { todayKey } from '@/lib/dates';
import { answerOrder, quizFor, scoreLine, scoreOf, shareQuiz } from '@/lib/quiz';
import { shareText } from '@/services/shareText';
import { actions, useApp } from '@/store/app';
import { alpha, colors, radius, size, space } from '@/theme';

type Row = Quiz['rows'][number];

const passageOf = ([, , [book, chapter, from, to]]: Row): PassageRef => ({ book, chapter, from, to });

const openChapter = ({ book, chapter }: PassageRef) => {
  actions.setLastRead(book, chapter);
  router.push('/bible');
};

/** The verse that holds the answer, from the Bible on this phone. */
function AnswerVerse({ passage }: { passage: PassageRef }) {
  const version = useApp((s) => s.version);
  const { data } = usePassage(version, passage);
  return (
    <Press accessibilityRole="button" accessibilityHint="Opens the chapter" onPress={() => openChapter(passage)} style={styles.verse}>
      <T variant="quote">{passageText(data)}</T>
      <T variant="sub" color={colors.accentText}>{refLabel(passage)} · {version}</T>
    </Press>
  );
}

function Answer({ text, right, chosen, answered, onPress }: { text: string; right: boolean; chosen: boolean; answered: boolean; onPress: () => void }) {
  const missed = answered && chosen && !right;
  const showRight = answered && right;
  const result = showRight ? ', the right answer' : missed ? ', your answer' : '';
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${text}${result}`}
      accessibilityState={{ disabled: answered, selected: chosen }}
      disabled={answered}
      onPress={onPress}
      style={[styles.answer, showRight && styles.right, missed && styles.missed, answered && !right && !chosen && styles.faded]}>
      <T variant="headline" style={styles.flex}>{text}</T>
      {showRight ? <Icon name="check" size={size.icon} color={colors.accentText} weight="semibold" /> : null}
      {missed ? <Icon name="close" size={size.iconSmall} color={colors.muted} weight="semibold" /> : null}
    </Press>
  );
}

function Result({ quiz, answers }: { quiz: Quiz; answers: readonly number[] }) {
  const score = scoreOf(answers);
  return (
    <Animated.View entering={revealIn} style={styles.block}>
      <View style={styles.score} accessible accessibilityLabel={`${scoreLine(score, answers.length)} You got ${score} of ${answers.length}.`}>
        <T variant="display" color={colors.accentText}>{score} of {answers.length}</T>
        <T variant="title">{scoreLine(score, answers.length)}</T>
        <T variant="callout" color={colors.muted} center>A new quiz comes tomorrow. Tap any question to read its chapter.</T>
      </View>
      <Button label="Share my score" icon="share" variant="accent" onPress={() => shareText(shareQuiz(quiz.title, answers))} />
      {quiz.rows.map((row, index) => {
        const right = answers[index] === 0;
        return (
          <Press key={row[0]} accessibilityRole="button" accessibilityLabel={`${row[0]} ${row[1][0]}. ${right ? 'You got this one.' : 'You missed this one.'}`} accessibilityHint="Opens the chapter" onPress={() => openChapter(passageOf(row))} style={styles.review}>
            <View style={[styles.mark, right && styles.markRight]}>
              <Icon name={right ? 'check' : 'book'} size={size.iconSmall} color={right ? colors.accentText : colors.muted} weight="semibold" />
            </View>
            <View style={styles.flex}>
              <T variant="sub" color={colors.muted}>{row[0]}</T>
              <T variant="headline">{row[1][0]}</T>
              <T variant="caption" color={colors.accentText}>{refLabel(passageOf(row))}</T>
            </View>
            <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} />
          </Press>
        );
      })}
    </Animated.View>
  );
}

/** Five questions about one Bible story, new every day. Answers are saved as you go, so you can come back to finish. */
export default function DailyQuiz() {
  // Stays on the day it was opened, so midnight can't swap the questions halfway.
  const [day] = useState(todayKey);
  const quiz = quizFor(day);
  const answers = useApp((s) => s.quizDays[day]);
  const answered = answers?.length ?? 0;
  const [at, setAt] = useState(answered);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const row = quiz.rows[at];
  const chosen = answers?.[at];
  const isAnswered = chosen !== undefined;

  useEffect(() => scroller.current?.scrollTo({ y: 0, animated: false }), [at]);

  const choose = (answer: number) => {
    if (isAnswered) return;
    Haptics.impactAsync(answer === 0 ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Soft);
    actions.answerQuiz(day, answer);
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Bible quiz' }} />
      <ScrollView ref={scroller} style={styles.screen} contentContainerStyle={styles.content} contentInsetAdjustmentBehavior="automatic">
        <Photo name={quiz.photo} scrim="bottom" radius={radius.lg} style={styles.photo}>
          <T variant="label" color={colors.white}>{"Today's quiz"}</T>
          <T variant="title" color={colors.white} accessibilityRole="header">{quiz.title}</T>
        </Photo>
        {row ? (
          <>
            <View style={styles.progress}>
              <View style={styles.flex}><Progress value={(at + (isAnswered ? 1 : 0)) / quiz.rows.length} /></View>
              <T variant="caption" color={colors.muted}>{at + 1} of {quiz.rows.length}</T>
            </View>
            <Animated.View key={at} entering={revealIn} style={styles.block}>
              <T variant="title3" accessibilityRole="header">{row[0]}</T>
              <View style={styles.answers}>
                {answerOrder(day, at).map((answer) => (
                  <Answer key={answer} text={row[1][answer]!} right={answer === 0} chosen={chosen === answer} answered={isAnswered} onPress={() => choose(answer)} />
                ))}
              </View>
              {isAnswered ? (
                <Animated.View entering={revealIn} style={styles.block}>
                  <T variant="headline" color={colors.accentText} accessibilityLiveRegion="polite">{chosen === 0 ? "That's right!" : `Good try. It's "${row[1][0]}."`}</T>
                  <AnswerVerse passage={passageOf(row)} />
                  <Button label={at + 1 < quiz.rows.length ? 'Next question' : 'See my score'} onPress={() => setAt(at + 1)} />
                </Animated.View>
              ) : null}
            </Animated.View>
          </>
        ) : (
          <Result quiz={quiz} answers={answers ?? []} />
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xs },
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: space.lg, paddingBottom: space.huge, gap: space.xl },
  photo: { height: size.verseMin, padding: space.lg, justifyContent: 'flex-end', gap: space.xs },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  block: { gap: space.lg },
  answers: { gap: space.md },
  answer: { minHeight: size.thumb, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md, borderRadius: radius.md, borderWidth: size.border, borderColor: colors.line, backgroundColor: colors.card },
  right: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  missed: { backgroundColor: colors.peach, borderColor: colors.peach },
  faded: { opacity: alpha.faint },
  verse: { gap: space.sm, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  score: { alignItems: 'center', gap: space.sm, paddingVertical: space.md },
  review: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  mark: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.fieldBg },
  markRight: { backgroundColor: colors.accentSoft },
});
