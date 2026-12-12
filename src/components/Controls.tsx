import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';

import { alpha, colors, fonts, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { T } from './T';

/* ---------- Screen ---------- */

export function Screen({ children, contentStyle, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView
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
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.card, { opacity: pressed ? alpha.pressed : 1 }, style]}>
      {children}
    </Pressable>
  );
}

/* ---------- Chip ---------- */

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      hitSlop={space.xs}
      style={[styles.chip, selected && styles.chipOn]}>
      <T variant="sub" color={selected ? colors.white : colors.ink} style={styles.chipText}>
        {label}
      </T>
    </Pressable>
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
  return (
    <View style={styles.seg} accessibilityRole="tablist">
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable key={option.value} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(option.value)} style={[styles.segItem, on && styles.segOn]}>
            <T variant="sub" color={on ? colors.ink : colors.muted} style={styles.chipText}>
              {option.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Option (radio) ---------- */

export function Option({ title, detail, selected, onPress }: { title: string; detail?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} style={[styles.option, selected && styles.optionOn]}>
      <View style={styles.flex}>
        <T variant="headline">{title}</T>
        {detail ? <T variant="sub" color={colors.muted}>{detail}</T> : null}
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>{selected ? <View style={styles.radioDot} /> : null}</View>
    </Pressable>
  );
}

/* ---------- Progress ---------- */

const PERCENT = 100;

export function Progress({ value, light }: { value: number; light?: boolean }) {
  const percent = `${Math.round(Math.min(1, Math.max(0, value)) * PERCENT)}%` as const;
  return (
    <View style={[styles.track, light && styles.trackLight]} accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(value * PERCENT), min: 0, max: PERCENT }}>
      <View style={[styles.fill, light && styles.fillLight, { width: percent }]} />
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
    <Pressable disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} onPress={onPress} style={({ pressed }) => [styles.row, !last && styles.rowLine, { opacity: pressed ? alpha.pressed : 1 }]}>
      <T variant="body" color={danger ? colors.danger : colors.ink} style={styles.flex}>{title}</T>
      {value ? <T variant="callout" color={colors.muted}>{value}</T> : null}
      {onPress && !danger ? <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} /> : null}
    </Pressable>
  );
}

export function ToggleRow({ title, value, onChange, last }: { title: string; value: boolean; onChange: (on: boolean) => void; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowLine]}>
      <T variant="body" style={styles.flex}>{title}</T>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.sage, false: colors.line }} thumbColor={colors.white} accessibilityLabel={title} />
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
  card: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: size.hairline, borderColor: colors.line, padding: space.lg },
  chip: { minHeight: size.chip, paddingHorizontal: space.lg, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line, backgroundColor: colors.white, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontFamily: fonts.sansMedium },
  chipRow: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg },
  wrap: { flexWrap: 'wrap', paddingHorizontal: 0 },
  bleed: { marginHorizontal: -space.lg, flexGrow: 0 },
  seg: { flexDirection: 'row', backgroundColor: colors.fieldBg, borderRadius: radius.pill, padding: space.xs },
  segItem: { flex: 1, minHeight: size.chip, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.white },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: size.border, borderColor: colors.line },
  optionOn: { borderColor: colors.ink },
  radio: { width: size.icon + space.xxs, height: size.icon + space.xxs, borderRadius: radius.pill, borderWidth: size.border, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  radioDot: { width: space.sm, height: space.sm, borderRadius: radius.pill, backgroundColor: colors.white },
  track: { height: size.progress, borderRadius: size.progress, backgroundColor: colors.line, overflow: 'hidden' },
  trackLight: { backgroundColor: 'rgba(255,255,255,0.3)' },
  fill: { height: '100%', backgroundColor: colors.ink },
  fillLight: { backgroundColor: colors.white },
  section: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: space.lg },
  group: { gap: space.sm, marginTop: space.sm },
  groupTitle: { marginLeft: space.lg },
  groupBody: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: size.hairline, borderColor: colors.line, overflow: 'hidden' },
  groupFooter: { marginHorizontal: space.lg },
  row: { minHeight: size.touch + space.sm, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg },
  rowLine: { borderBottomWidth: size.hairline, borderBottomColor: colors.line },
  empty: { alignItems: 'center', gap: space.sm, padding: space.xxl },
});
