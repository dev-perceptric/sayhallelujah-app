import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { colors, fonts, radius, size, space, type } from '@/theme';

export const MAX_NAME = 40;

/** A single-line field in the circle sheets, styled like the rest of the app's forms. */
export function Field(props: TextInputProps) {
  return <TextInput placeholderTextColor={colors.muted} maxLength={MAX_NAME} {...props} style={[styles.field, props.style]} />;
}

/** The person's name as their circle sees it. */
export function NameField({ value, onChangeText }: { value: string; onChangeText: (text: string) => void }) {
  return (
    <Field
      value={value}
      onChangeText={onChangeText}
      placeholder="Your first name"
      autoComplete="given-name"
      textContentType="givenName"
      accessibilityLabel="Your name in the circle"
    />
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: size.button,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: size.hairline,
    borderColor: colors.line,
    paddingHorizontal: space.lg,
    fontFamily: fonts.sans,
    fontSize: type.body.fontSize,
    color: colors.ink,
  },
});
