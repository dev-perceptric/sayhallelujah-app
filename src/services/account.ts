import type { AuthError, Session } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { actions } from '@/store/app';
import { forgetPushToken } from './push';
import { supabase } from './supabase';

export type Account = {
  /** False until the saved session has been read. */
  ready: boolean;
  /** True when the person has saved their account with Apple or email. */
  saved: boolean;
  email: string | null;
  provider: 'apple' | 'email' | null;
};

/**
 * What the email code does.
 * `link` adds the email to the account this phone already has, so posts stay.
 * `signin` signs in to an account that already uses this email.
 */
export type EmailMode = 'link' | 'signin';

export class AccountError extends Error {}

const ALREADY_USED = new Set(['email_exists', 'identity_already_exists', 'user_already_exists']);

const describe = (session: Session | null): Account => {
  const user = session?.user;
  if (!user || user.is_anonymous) return { ready: true, saved: false, email: null, provider: null };
  const providers = (user.app_metadata.providers as string[] | undefined) ?? [];
  return { ready: true, saved: true, email: user.email ?? null, provider: providers.includes('apple') ? 'apple' : 'email' };
};

/** The current account, kept up to date as people sign in and out. */
export const useAccount = (): Account => {
  const [account, setAccount] = useState<Account>({ ready: false, saved: false, email: null, provider: null });
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setAccount(describe(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return account;
};

const fail = (error: AuthError | null, fallback: string): void => {
  if (!error) return;
  throw new AccountError(error.message || fallback);
};

const currentSession = async (): Promise<Session | null> => (await supabase.auth.getSession()).data.session;

/** True while this phone uses a guest account that has not been saved. */
export const isGuest = async (): Promise<boolean> => Boolean((await currentSession())?.user.is_anonymous);

/** Sign in with Apple works only on iPhone and iPad. */
export const appleAvailable = async (): Promise<boolean> => Platform.OS === 'ios' && AppleAuthentication.isAvailableAsync();

const usedElsewhere = (error: AuthError): boolean => Boolean(error.code && ALREADY_USED.has(error.code));

/** Opens the Apple sheet. Returns null when the person closes it. */
const askApple = async (): Promise<AppleAuthentication.AppleAuthenticationCredential | null> => {
  try {
    return await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    });
  } catch (error) {
    if ((error as { code?: string }).code === 'ERR_REQUEST_CANCELED') return null;
    throw error;
  }
};

/**
 * Saves this phone's guest account with Apple, so its posts stay.
 * If that Apple ID already has an account, signs in to that one instead.
 * Returns false when the person closes the Apple sheet.
 */
export const signInWithApple = async (): Promise<boolean> => {
  const credential = await askApple();
  if (!credential?.identityToken) return false;
  const token = credential.identityToken;

  // Apple shares the name only the first time, so keep it when it comes.
  const name = credential.fullName?.givenName;
  if (name) actions.setDisplayName(name);

  const session = await currentSession();
  if (session?.user.is_anonymous) {
    const { error } = await supabase.auth.linkIdentity({ provider: 'apple', token });
    if (!error) {
      await supabase.auth.refreshSession();
      return true;
    }
    if (!usedElsewhere(error)) fail(error, 'Could not save your account.');
  }
  const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token });
  fail(error, 'Could not sign in with Apple.');
  return true;
};

/**
 * Ends this app's access to the person's Apple account, which Apple asks for before an account is deleted.
 * Apple's sheet opens once more, because only a fresh sign-in gives the one-time code the server needs.
 * `failed` still lets the account be deleted, so nobody gets stuck.
 */
export const unlinkApple = async (): Promise<'done' | 'cancelled' | 'failed'> => {
  const providers = ((await currentSession())?.user.app_metadata.providers as string[] | undefined) ?? [];
  if (!providers.includes('apple')) return 'done';
  try {
    if (!(await appleAvailable())) return 'failed';
    const credential = await askApple();
    if (!credential) return 'cancelled';
    const { error } = await supabase.functions.invoke('apple-revoke', { body: { code: credential.authorizationCode } });
    return error ? 'failed' : 'done';
  } catch {
    return 'failed';
  }
};

/** Emails a 6-digit code. Tells you which kind of code was sent. */
export const sendEmailCode = async (email: string): Promise<EmailMode> => {
  const session = await currentSession();
  if (session?.user.is_anonymous) {
    const { error } = await supabase.auth.updateUser({ email });
    if (!error) return 'link';
    if (!usedElsewhere(error)) fail(error, 'Could not send the code.');
  }
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  fail(error, 'Could not send the code.');
  return 'signin';
};

export const verifyEmailCode = async (email: string, code: string, mode: EmailMode): Promise<void> => {
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: mode === 'link' ? 'email_change' : 'email' });
  fail(error, 'That code did not work.');
  if (mode === 'link') await supabase.auth.refreshSession();
};

/** Signs out of this phone. The Prayer Wall makes a fresh guest account next time it is opened. */
export const signOut = async (): Promise<void> => {
  await forgetPushToken();
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  fail(error, 'Could not sign out.');
};
