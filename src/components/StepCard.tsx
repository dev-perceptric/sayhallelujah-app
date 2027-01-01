import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LayoutAnimationConfig, ZoomIn } from 'react-native-reanimated';

import type { PhotoKey } from '@/data/photos';
import { colors, motion, radius, size, space } from '@/theme';
import { Chevron, dropdownLayout, revealIn, revealOut } from './Dropdown';
import { Icon, type IconName } from './Icon';
import { PulseRing } from './Motion';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

type Props = {
  photo: PhotoKey;
  icon: IconName;
  /** Small line above the title, such as "Prayer · 2 min". */
  label: string;
  title: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  /** Drawn over the photo while the card is open, such as the sky's color. */
  overlay?: ReactNode;
  children: ReactNode;
};

/** A photo card that opens in place. Used for the steps on the Today screen. */
export function StepCard({ photo, icon, label, title, done, open, onToggle, overlay, children }: Props) {
  const toggle = () => {
    Haptics.selectionAsync();
    onToggle();
  };

  return (
    <Animated.View layout={dropdownLayout} style={styles.wrap}>
      <Photo name={photo} faces={!open} scrim={open ? 'full' : 'card'} overlay={open ? overlay : undefined} style={styles.photo}>
        <Press
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${label}. ${title}${done ? '. Done' : ''}`}
          onPress={toggle}
          style={styles.head}>
          <View style={[styles.badge, done && styles.badgeDone]}>
            <PulseRing trigger={done} />
            <LayoutAnimationConfig skipEntering>
              <Animated.View key={done ? 'done' : 'todo'} entering={ZoomIn.duration(motion.base)}>
                <Icon name={done ? 'check' : icon} size={size.icon} color={done ? colors.night : colors.white} weight="semibold" />
              </Animated.View>
            </LayoutAnimationConfig>
          </View>
          <View style={styles.flex}>
            <T variant="label" color={colors.white}>{label}</T>
            <T variant="headline" color={colors.white} numberOfLines={open ? undefined : 1}>{title}</T>
          </View>
          <Chevron open={open} color={colors.white} />
        </Press>
        {open ? (
          <Animated.View entering={revealIn} exiting={revealOut} style={styles.body}>
            {children}
          </Animated.View>
        ) : null}
      </Photo>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  wrap: { borderRadius: radius.lg, overflow: 'hidden' },
  photo: { backgroundColor: colors.night },
  head: { minHeight: size.step, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md },
  badge: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.glass, alignItems: 'center', justifyContent: 'center' },
  badgeDone: { backgroundColor: colors.sage },
  body: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.lg },
});
