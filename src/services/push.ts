import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { AppState as PhoneState } from 'react-native';

import { getState, subscribe } from '@/store/app';
import { reminderPermission } from './reminders';
import { supabase } from './supabase';
import { refreshCircles } from './circles';
import { refreshWall } from './wall';

/** Alerts the server sends, and the screen each one opens. Circle alerts open their circle. */
const ALERT_ROUTES = { wall: '/pray', review: '/me/review', circle: '/pray' } as const satisfies Record<string, Href>;
type AlertKind = keyof typeof ALERT_ROUTES;

const alertKind = (data: unknown): AlertKind | null => {
  if (typeof data !== 'object' || data === null || !('kind' in data)) return null;
  const { kind } = data;
  return kind === 'wall' || kind === 'review' || kind === 'circle' ? kind : null;
};

const alertRoute = (kind: AlertKind, data: unknown): Href => {
  const circleId = typeof data === 'object' && data !== null && 'circle_id' in data ? data.circle_id : null;
  if (kind === 'circle' && typeof circleId === 'string') return { pathname: '/circle/[id]', params: { id: circleId } };
  return ALERT_ROUTES[kind];
};

// Prayer Wall alerts still show while the app is open. Prayer reminders do not, since the person is already here.
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const show = alertKind(notification.request.content.data) !== null;
    return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
  },
});

type Registration = { token: string; userId: string; wall: boolean };
let registered: Registration | null = null;

const projectId = (): string | undefined => Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

/** The phone's push address, or null when alerts are off or the phone can't get one (like a simulator). */
const readToken = async (): Promise<string | null> => {
  if ((await reminderPermission()) !== 'granted') return null;
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId: projectId() });
    return data;
  } catch (error) {
    console.warn('No push token on this phone', error);
    return null;
  }
};

const register = async (): Promise<void> => {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  const token = await readToken();
  if (!token) return;
  const wall = getState().reminders.wall;
  const same = registered?.token === token && registered.userId === userId && registered.wall === wall;
  if (same) return;
  const { error } = await supabase.rpc('register_push_token', { token, wall_alerts: wall });
  if (error) {
    console.warn('Could not register for Prayer Wall alerts', error.message);
    return;
  }
  registered = { token, userId, wall };
};

let queue: Promise<void> = Promise.resolve();

/** Tells the server where to send Prayer Wall alerts. Calls run one at a time. */
export const syncPushToken = (): Promise<void> => {
  const previous = queue;
  queue = (async () => {
    await previous;
    await register();
  })();
  return queue;
};

/** Call before signing out, so this phone stops getting the old account's alerts. */
export const forgetPushToken = async (): Promise<void> => {
  const current = registered;
  registered = null;
  if (!current) return;
  const { error } = await supabase.rpc('remove_push_token', { token: current.token });
  if (error) console.warn('Could not remove the push token', error.message);
};

/**
 * Keeps the server's push address for this phone up to date, and opens the right screen when an alert is tapped.
 * Runs once at the root of the app.
 */
export const usePushAlerts = (): void => {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const later = () => setTimeout(syncPushToken, 0);
    const auth = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') registered = null;
      else later();
    });
    const phone = PhoneState.addEventListener('change', (next) => {
      if (next === 'active') syncPushToken();
    });
    const token = Notifications.addPushTokenListener(() => syncPushToken());
    let wall = getState().reminders.wall;
    const store = subscribe(() => {
      const next = getState().reminders.wall;
      if (next === wall) return;
      wall = next;
      syncPushToken();
    });
    const received = Notifications.addNotificationReceivedListener((notification) => {
      const kind = alertKind(notification.request.content.data);
      if (kind === 'wall') refreshWall();
      if (kind === 'circle') refreshCircles();
    });
    return () => {
      auth.data.subscription.unsubscribe();
      phone.remove();
      token.remove();
      store();
      received.remove();
    };
  }, []);

  useEffect(() => {
    if (response?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const { data } = response.notification.request.content;
    const kind = alertKind(data);
    if (!kind) return;
    Notifications.clearLastNotificationResponse();
    router.navigate(alertRoute(kind, data));
  }, [response]);
};
