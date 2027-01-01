import * as Haptics from 'expo-haptics';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { currentToast, hideToast, subscribeToast, type Toast } from '@/lib/toast';
import { colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

const SHOW_MS = 2600;
const SHOW_WITH_ACTION_MS = 4500;
const ENTER_MS = 240;
const EXIT_MS = 180;
const TOAST_SHADOW = 0.16;

/** iOS sheets sit above the app, so the note is drawn in a window of its own to stay on top. */
const Overlay = Platform.OS === 'ios' ? FullWindowOverlay : View;

export function Toaster() {
  const toast = useSyncExternalStore(subscribeToast, currentToast, currentToast);
  return (
    <Overlay style={styles.overlay} pointerEvents="box-none">
      {toast ? <Note key={toast.id} toast={toast} /> : null}
    </Overlay>
  );
}

function Note({ toast }: { toast: Toast }) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const timer = setTimeout(() => hideToast(toast.id), toast.action ? SHOW_WITH_ACTION_MS : SHOW_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + space.sm }]} pointerEvents="box-none">
      <Animated.View entering={FadeIn.duration(ENTER_MS)} exiting={FadeOut.duration(EXIT_MS)} style={styles.toast} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <View style={styles.icon}>
          <Icon name={toast.icon} size={size.iconSmall} color={colors.night} weight="semibold" />
        </View>
        <T variant="sub" color={colors.onInk} style={styles.text}>{toast.text}</T>
        {toast.action ? (
          <Press
            accessibilityRole="button"
            accessibilityLabel={toast.action.label}
            hitSlop={space.sm}
            onPress={() => {
              toast.action?.run();
              hideToast(toast.id);
            }}
            style={styles.action}>
            <T variant="sub" color={colors.onInk} style={styles.actionText}>{toast.action.label}</T>
          </Press>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  wrap: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', paddingHorizontal: space.xl },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    maxWidth: '100%',
    minHeight: size.touch,
    paddingLeft: space.sm,
    paddingRight: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    shadowColor: colors.night,
    shadowOpacity: TOAST_SHADOW,
    shadowRadius: space.lg,
    shadowOffset: { width: 0, height: space.xs },
  },
  icon: { width: size.avatar - space.xs, height: size.avatar - space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accent },
  text: { flexShrink: 1, fontFamily: fonts.sansMedium },
  action: { minHeight: size.touch - space.md, justifyContent: 'center', paddingLeft: space.xs },
  actionText: { fontFamily: fonts.sansSemibold, textDecorationLine: 'underline' },
});
