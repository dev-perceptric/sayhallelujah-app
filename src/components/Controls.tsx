import * as Haptics from 'expo-haptics';
import { useEffect, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { usePalette } from '@/lib/useScheme';
import { alpha, colors, fonts, motion, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Press } from './Press';
import { T } from './T';

/* ---------- Screen ---------- */

export function Screen({ children, contentStyle, ref, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle>; ref?: Ref<ComponentRef<typeof ScrollView>> }) {
  return (
    <ScrollView
      ref={ref}
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.screenContent, contentStyle]}
      keyboardDismissMode="interactive"
      {...rest}>
      {children}
    </ScrollView>
  );
}

/* ---------- Card ---------- */

export function Card({ children, onPress, style, label }: { children: ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; label?: string }) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Press accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.card, style]}>
      {children}
    </Press>
  );
}

/* ---------- Chip ---------- */

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      hitSlop={space.xs}
      style={[styles.chip, selected && styles.chipOn]}>
      <T variant="sub" color={selected ? colors.onInk : colors.ink} style={styles.chipText}>
        {label}
      </T>
    </Press>
  );
}

export function ChipRow({ children, scroll }: { children: ReactNode; scroll?: boolean }) {
  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow} style={styles.bleed}>
        {children}
      </ScrollView>
    );
  }
  return <View style={[styles.chipRow, styles.wrap]}>{children}</View>;
}

/* ---------- Segmented ---------- */

export function Segmented<T extends string>({ options, value, onChange }: { options: readonly { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const itemWidth = options.length > 0 ? width / options.length : 0;
  const x = useSharedValue(index * itemWidth);

  useEffect(() => {
    x.value = withSpring(index * itemWidth, motion.soft);
  }, [index, itemWidth, x]);

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={styles.seg} accessibilityRole="tablist">
      <View style={styles.segTrack} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? <Animated.View pointerEvents="none" style={[styles.segThumb, { width: itemWidth }, thumb]} /> : null}
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => {
                if (!on) Haptics.selectionAsync();
                onChange(option.value);
              }}
              style={styles.segItem}>
              <T variant="sub" color={on ? colors.ink : colors.muted} style={styles.chipText}>
                {option.label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- Option (radio) ---------- */

/** The round mark that shows which choice is on. */
export function Radio({ on }: { on: boolean }) {
  return <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>;
}

export function Option({ title, detail, selected, onPress }: { title: string; detail?: string; selected: boolean; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => {
        Haptics.selectionAsync();
        onPress();
      }}
      style={[styles.option, selected && styles.optionOn]}>
      <View style={styles.flex}>
        <T variant="headline">{title}</T>
        {detail ? <T variant="sub" color={colors.muted}>{detail}</T> : null}
      </View>
      <Radio on={selected} />
    </Press>
  );
}

/* ---------- Progress ---------- */

const PERCENT = 100;
/** The bar turns sage as it fills the last stretch. */
const FULL_FROM = 0.99;

export function Progress({ value, light }: { value: number; light?: boolean }) {
  const clamped = Math.min(1, Math.max(0, value));
  const fill = useSharedValue(clamped);
  const ink = usePalette().ink;

  useEffect(() => {
    fill.value = withTiming(clamped, { duration: motion.slow });
  }, [clamped, fill]);

  const bar = useAnimatedStyle(() => ({
    width: `${fill.value * PERCENT}%`,
    backgroundColor: light ? colors.white : interpolateColor(fill.value, [0, FULL_FROM, 1], [ink, ink, colors.sage]),
  }));

  return (
    <View style={[styles.track, light && styles.trackLight]} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(clamped * PERCENT), min: 0, max: PERCENT }}>
      <Animated.View style={[styles.fill, bar]} />
    </View>
  );
}

/* ---------- Section header ---------- */

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.section}>
      <T variant="title3" accessibilityRole="header">{title}</T>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={space.md} accessibilityRole="button">
          <T variant="callout" color={colors.sageText}>{action}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------- Settings rows (inset grouped) ---------- */

export function Group({ title, children, footer }: { title?: string; children: ReactNode; footer?: string }) {
  return (
    <View style={styles.group}>
      {title ? <T variant="label" color={colors.muted} style={styles.groupTitle}>{title}</T> : null}
      <View style={styles.groupBody}>{children}</View>
      {footer ? <T variant="caption" color={colors.muted} style={styles.groupFooter}>{footer}</T> : null}
    </View>
  );
}

export function Row({ title, value, onPress, danger, last }: { title: string; value?: string; onPress?: () => void; danger?: boolean; last?: boolean }) {
  return (
    <Pressable disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <T variant="body" color={danger ? colors.danger : colors.ink} style={styles.flex}>{title}</T>
      {value ? <T variant="body" color={colors.muted}>{value}</T> : null}
      {onPress && !danger ? <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} weight="semibold" /> : null}
      {last ? null : <View style={styles.rowLine} />}
    </Pressable>
  );
}

export function ToggleRow({ title, value, onChange, last }: { title: string; value: boolean; onChange: (on: boolean) => void; last?: boolean }) {
  return (
    <View style={styles.row}>
      <T variant="body" style={styles.flex}>{title}</T>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.sage, false: colors.line }} thumbColor={colors.white} accessibilityLabel={title} />
      {last ? null : <View style={styles.rowLine} />}
    </View>
  );
}

/* ---------- Empty state ---------- */

export function Empty({ title, body, children }: { title: string; body: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <T variant="headline" center>{title}</T>
      <T variant="sub" color={colors.muted} center>{body}</T>
      {children}
    </View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.cream },
  screenContent: { padding: space.lg, paddingBottom: space.huge, gap: space.md },
  card: { backgroundColor: colors.card, borderRadius: radius.md, padding: space.lg },
  chip: { minHeight: size.chip, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.card, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontFamily: fonts.sansMedium },
  chipRow: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg },
  wrap: { flexWrap: 'wrap', paddingHorizontal: 0 },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  seg: { backgroundColor: colors.fieldBg, borderRadius: radius.pill, padding: space.xs },
  segTrack: { flexDirection: 'row' },
  segThumb: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.pill, backgroundColor: colors.card, shadowColor: colors.night, shadowOpacity: alpha.shadow, shadowRadius: space.sm, shadowOffset: { width: 0, height: space.xxs } },
  segItem: { flex: 1, minHeight: size.chip, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: size.border, borderColor: colors.line },
  optionOn: { borderColor: colors.ink },
  radio: { width: size.icon + space.xxs, height: size.icon + space.xxs, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  radioDot: { width: space.sm, height: space.sm, borderRadius: radius.pill, backgroundColor: colors.onInk },
  track: { height: size.progress, borderRadius: size.progress, backgroundColor: colors.line, overflow: 'hidden' },
  trackLight: { backgroundColor: 'rgba(255,255,255,0.3)' },
  fill: { height: '100%', backgroundColor: colors.ink },
  section: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: space.lg },
  group: { gap: space.sm, marginTop: space.sm },
  groupTitle: { marginLeft: space.lg },
  groupBody: { backgroundColor: colors.card, borderRadius: radius.md, overflow: 'hidden' },
  groupFooter: { marginHorizontal: space.lg },
  row: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md },
  rowPressed: { backgroundColor: colors.fieldBg },
  rowLine: { position: 'absolute', left: space.lg, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
  empty: { alignItems: 'center', gap: space.sm, padding: space.xxl },
});
