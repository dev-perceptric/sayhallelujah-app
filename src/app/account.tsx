import * as AppleAuthentication from 'expo-apple-authentication';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Confetti } from '@/components/Confetti';
import { PillButton } from '@/components/PillButton';
import { T } from '@/components/T';
import {
  AccountError,
  appleAvailable,
  sendEmailCode,
  signInWithApple,
  signOut,
  useAccount,
  verifyEmailCode,
  type EmailMode,
} from '@/services/account';
import { colors, fonts, motion, radius, size, space } from '@/theme';

const CODE_LENGTH = 6;
const CODE_SPACING = 8;
const BURST_FROM = 0.3;
/**
 * A rough email check: something, an @, a name, a dot, an ending. No spaces.
 * Matches "grace@example.com". Rejects "grace@example" and "grace @example.com".
 * Try it: https://regex101.com/?flavor=javascript&regex=%5E%5B%5E%5Cs%40%5D%2B%40%5B%5E%5Cs%40%5D%2B%5C.%5B%5E%5Cs%40%5D%2B%24&testString=grace%40example.com
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * Anything that is not a digit, so pasted codes like "123 456" become "123456".
 * Matches " " and "-" in "123-456". Leaves "123456" alone.
 * Try it: https://regex101.com/?flavor=javascript&regex=%5CD&flags=g&testString=123-456
 */
const NOT_DIGIT = /\D/g;
const HALF = 0.5;

type Stage = 'start' | 'code';

const BENEFITS: readonly { emoji: string; text: string }[] = [
  { emoji: '🕊️', text: 'Your Prayer Wall posts stay yours' },
  { emoji: '📱', text: 'Sign in on a new phone and pick up where you left off' },
  { emoji: '🔒', text: 'No password to remember' },
];

const showError = (error: unknown) =>
  Alert.alert('Something went wrong', error instanceof AccountError ? error.message : 'Check your connection and try again.');

export default function AccountScreen() {
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [hasApple, setHasApple] = useState(false);
  const [stage, setStage] = useState<Stage>('start');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [mode, setMode] = useState<EmailMode>('link');
  const [busy, setBusy] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const check = async () => setHasApple(await appleAvailable());
    check();
  }, []);

  const celebrate = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setBurst((count) => count + 1);
    setStage('start');
    setCode('');
  };

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  };

  const apple = () =>
    run(async () => {
      if (await signInWithApple()) celebrate();
    });

  const sendCode = () =>
    run(async () => {
      setMode(await sendEmailCode(email.trim()));
      setStage('code');
    });

  const confirm = (value: string = code) =>
    run(async () => {
      await verifyEmailCode(email.trim(), value, mode);
      celebrate();
    });

  const typeCode = (value: string) => {
    const digits = value.replace(NOT_DIGIT, '').slice(0, CODE_LENGTH);
    setCode(digits);
    if (digits.length === CODE_LENGTH && !busy) confirm(digits);
  };

  const leave = () =>
    Alert.alert('Sign out?', 'Your posts stay with your account. Sign back in any time with the same Apple ID or email.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => run(signOut) },
    ]);

  if (!account.ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.muted} />
      </View>
    );
  }

  const emailOk = EMAIL_PATTERN.test(email.trim());
  const posted = reason === 'post';

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xl }]} keyboardShouldPersistTaps="handled">
        {account.saved ? (
          <Animated.View key="saved" entering={FadeInDown.duration(motion.slow)} style={styles.center}>
            <View style={styles.badge}>
              <T style={styles.badgeEmoji} accessible={false}>🙌</T>
            </View>
            <T variant="title" center accessibilityRole="header">{burst > 0 ? 'Your account is saved' : "You're signed in"}</T>
            <T variant="callout" color={colors.muted} center>
              {account.provider === 'apple' ? 'Signed in with Apple' : 'Signed in with email'}
              {account.email ? `\n${account.email}` : ''}
            </T>
            <View style={styles.actions}>
              <Button label="Done" onPress={() => router.back()} />
              <Button label="Sign out" variant="ghost" onPress={leave} disabled={busy} />
            </View>
          </Animated.View>
        ) : (
          <Animated.View key="guest" entering={FadeIn.duration(motion.base)} style={styles.stack}>
            <View style={styles.center}>
              <View style={styles.badge}>
                <T style={styles.badgeEmoji} accessible={false}>{posted ? '🙏' : '💛'}</T>
              </View>
              <T variant="title" center accessibilityRole="header">{posted ? 'Your request is in' : 'Save your account'}</T>
              <T variant="callout" color={colors.muted} center>
                {posted ? 'Save your account so you can follow it, even on a new phone.' : 'Keep your place in the community, even if you change phones.'}
              </T>
            </View>

            <View style={styles.benefits}>
              {BENEFITS.map((benefit, index) => (
                <Animated.View key={benefit.text} entering={FadeInDown.delay(index * motion.fast).duration(motion.base)} style={styles.benefit}>
                  <T style={styles.benefitEmoji} accessible={false}>{benefit.emoji}</T>
                  <T variant="callout" style={styles.flex}>{benefit.text}</T>
                </Animated.View>
              ))}
            </View>

            {stage === 'start' ? (
              <Animated.View key="start" entering={FadeIn.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={styles.stack}>
                {hasApple ? (
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                    cornerRadius={size.button * HALF}
                    style={styles.apple}
                    onPress={apple}
                  />
                ) : null}
                {hasApple ? (
                  <View style={styles.orRow}>
                    <View style={styles.rule} />
                    <T variant="caption" color={colors.muted}>or use your email</T>
                    <View style={styles.rule} />
                  </View>
                ) : null}
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.muted}
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="send"
                  onSubmitEditing={() => emailOk && sendCode()}
                  accessibilityLabel="Email address"
                  style={styles.input}
                />
                <Button label={busy ? 'Sending…' : 'Email me a code'} variant="outline" icon="mail" disabled={!emailOk || busy} onPress={sendCode} />
              </Animated.View>
            ) : (
              <Animated.View key="code" entering={FadeInDown.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={styles.stack}>
                <T variant="callout" center>
                  We sent a 6-digit code to{'\n'}
                  <T variant="callout" style={styles.bold}>{email.trim()}</T>
                </T>
                <TextInput
                  value={code}
                  onChangeText={typeCode}
                  placeholder="••••••"
                  placeholderTextColor={colors.line}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  maxLength={CODE_LENGTH}
                  autoFocus
                  accessibilityLabel="6-digit code"
                  style={[styles.input, styles.code]}
                />
                <Button label={busy ? 'Checking…' : 'Confirm'} disabled={code.length !== CODE_LENGTH || busy} onPress={() => confirm()} />
                <View style={styles.links}>
                  <PillButton icon="refresh" label="Send a new code" onPress={sendCode} />
                  <PillButton icon="pencil" label="Change email" onPress={() => setStage('start')} />
                </View>
                <T variant="caption" color={colors.muted} center>{"Check your spam folder if it doesn't show up in a minute."}</T>
              </Animated.View>
            )}

            <T variant="caption" color={colors.muted} center>We only use your email to sign you in. Your name on the wall is up to you.</T>
          </Animated.View>
        )}
      </ScrollView>
      <Confetti fire={burst} from={BURST_FROM} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream },
  content: { padding: space.xl, gap: space.xl },
  flex: { flex: 1 },
  bold: { fontFamily: fonts.sansSemibold },
  stack: { gap: space.md },
  center: { alignItems: 'center', gap: space.sm },
  badge: { width: size.thumb + space.lg, height: size.thumb + space.lg, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  badgeEmoji: { fontSize: size.iconLarge + space.sm, lineHeight: size.thumb },
  benefits: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: size.hairline, borderColor: colors.line, padding: space.lg, gap: space.md },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  benefitEmoji: { fontSize: size.icon, lineHeight: size.iconLarge },
  apple: { height: size.button, width: '100%' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  rule: { flex: 1, height: size.hairline, backgroundColor: colors.line },
  input: { minHeight: size.button, borderRadius: radius.sm, backgroundColor: colors.white, borderWidth: size.hairline, borderColor: colors.line, paddingHorizontal: space.lg, fontFamily: fonts.sans, fontSize: size.iconSmall + space.xxs, color: colors.ink },
  code: { textAlign: 'center', fontFamily: fonts.heading, fontSize: size.iconLarge, letterSpacing: CODE_SPACING },
  links: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  actions: { alignSelf: 'stretch', gap: space.sm, marginTop: space.lg },
});
