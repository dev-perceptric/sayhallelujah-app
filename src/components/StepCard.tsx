import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LayoutAnimationConfig } from 'react-native-reanimated';

import type { PhotoKey } from '@/data/photos';
import { colors, motion, radius, size, space } from '@/theme';
import { dropdownLayout, revealIn, revealOut } from './Dropdown';
import { Icon, type IconName } from './Icon';
import { PulseRing } from './Motion';
import { Photo } from './Photo';
import { Press } from './Press';
import { T } from './T';

type Props = {
  photo: PhotoKey;
  icon: IconName;
  /** Small line under the title, such as "Prayer · 2 min". */
  label: string;
  title: string;
  done: boolean;
  open: boolean;
  onToggle: () => void;
  /** The last step has no line below its dot. */
  last?: boolean;
  children: ReactNode;
};

/** One step of the day: a dot on the timeline and a card that opens in place. */
export function StepCard({ photo, icon, label, title, done, open, onToggle, last, children }: Props) {
  const toggle = () => {
    Haptics.selectionAsync();
    onToggle();
  };

  return (
    <Animated.View layout={dropdownLayout} style={styles.step}>
      <View style={styles.rail}>
        <View style={[styles.dot, done && styles.dotDone]}>
          <PulseRing trigger={done} />
          {done ? (
            <LayoutAnimationConfig skipEntering>
              <Animated.View entering={FadeIn.duration(motion.base)}>
                <Icon name="check" size={size.iconSmall} color={colors.white} weight="semibold" />
              </Animated.View>
            </LayoutAnimationConfig>
          ) : null}
        </View>
        {last ? null : <View style={[styles.line, done && styles.lineDone]} />}
      </View>
      <Animated.View layout={dropdownLayout} style={styles.card}>
        <Press
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={`${title}. ${label}${done ? '. Done' : ''}`}
          onPress={toggle}
          style={styles.head}>
          <View style={styles.words}>
            <T variant="headline" numberOfLines={open ? undefined : 2}>{title}</T>
            <View style={styles.label}>
              <Icon name={icon} size={size.iconSmall} color={colors.accentText} />
              <T variant="sub" color={colors.muted}>{label}</T>
            </View>
          </View>
          <Photo name={photo} radius={radius.sm} style={styles.photo} />
        </Press>
        {open ? (
          <Animated.View entering={revealIn} exiting={revealOut} style={styles.body}>
            {children}
          </Animated.View>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: space.md },
  rail: { width: size.face, alignItems: 'center' },
  dot: { marginTop: space.xxxl, width: size.face, height: size.face, borderRadius: radius.pill, borderWidth: space.xxs, borderColor: colors.line, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  dotDone: { backgroundColor: colors.accent, borderColor: colors.accent },
  /** Reaches past the gap between cards to meet the next dot. */
  line: { flex: 1, width: space.xxs, marginTop: space.xs, marginBottom: -(space.xxxl + space.sm), borderRadius: space.xxs, backgroundColor: colors.line },
  lineDone: { backgroundColor: colors.accent },
  card: { flex: 1, borderRadius: radius.md, backgroundColor: colors.card, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, paddingLeft: space.lg },
  words: { flex: 1, gap: space.xs },
  label: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  photo: { width: size.category, height: size.step - space.lg },
  body: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.lg },
});
