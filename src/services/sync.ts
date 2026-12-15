import { useEffect } from 'react';

import { mergeStates, pickSynced } from '@/lib/syncMerge';
import { getState, setState, subscribe } from '@/store/app';
import type { Json } from './database.types';
import { supabase } from './supabase';

/** Waits for a short pause in changes, so a burst of taps becomes one save. */
const SAVE_DELAY_MS = 4000;

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let lastSaved = '';

const savedUserId = async (): Promise<string | null> => {
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  return user && !user.is_anonymous ? user.id : null;
};

/** Saves this phone's copy to the account. Only runs after the first pull for that account. */
const saveNow = async (): Promise<void> => {
  const userId = await savedUserId();
  if (!userId || getState().syncedUserId !== userId) return;
  const data = pickSynced(getState());
  const body = JSON.stringify(data);
  if (body === lastSaved) return;
  const { error } = await supabase.from('user_state').upsert({ data: JSON.parse(body) as Json }, { onConflict: 'user_id' });
  if (error) {
    console.warn('Could not save to your account', error.message);
    return;
  }
  lastSaved = body;
};

const scheduleSave = (): void => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveNow, SAVE_DELAY_MS);
};

/**
 * Pulls the account's saved copy and merges it with this phone.
 * Signing in to a different account (a new phone) takes that account's settings.
 * The same account again (an app restart) keeps this phone's settings. Days, prayers and journal entries always combine.
 */
const pullAndMerge = async (userId: string): Promise<void> => {
  const { data, error } = await supabase.from('user_state').select('data').maybeSingle();
  if (error) {
    console.warn('Could not load your account', error.message);
    return;
  }
  const prefer = getState().syncedUserId === userId ? 'local' : 'remote';
  const remote = data?.data;
  setState((s) => ({
    ...(remote && typeof remote === 'object' && !Array.isArray(remote) ? mergeStates(pickSynced(s), remote, prefer) : {}),
    syncedUserId: userId,
  }));
  await saveNow();
};

/** Keeps the saved account and this phone in step. Runs once at the root of the app. */
export const useAccountSync = (): void => {
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (event === 'SIGNED_OUT') {
        setState(() => ({ syncedUserId: null }));
        return;
      }
      if (!user || user.is_anonymous) return;
      const changed = getState().syncedUserId !== user.id;
      if (changed || event === 'INITIAL_SESSION') {
        // Supabase asks that other calls wait until this callback has returned.
        setTimeout(() => pullAndMerge(user.id), 0);
      }
    });
    const unsubscribe = subscribe(scheduleSave);
    return () => {
      data.subscription.unsubscribe();
      unsubscribe();
      clearTimeout(saveTimer);
    };
  }, []);
};
