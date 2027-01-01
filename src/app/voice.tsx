import * as Haptics from 'expo-haptics';
import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HeaderText } from '@/components/HeaderText';
import { Icon } from '@/components/Icon';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { VoiceFace } from '@/components/VoiceFace';
import { VOICE_INFO } from '@/data/voices';
import { READY_VOICES, useVoice } from '@/lib/voice';
import { actions, type Voice } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

/** Choose who reads. Opened over a playing prayer, a tap switches the voice right away. */
export default function VoiceSheet() {
  const insets = useSafeAreaInsets();
  const chosen = useVoice();

  const choose = (voice: Voice) => {
    Haptics.selectionAsync();
    actions.setVoice(voice);
  };

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <HeaderText label="Done" strong onPress={() => router.back()} /> }} />
      <View style={[styles.root, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.row}>
          {READY_VOICES.map((voice) => {
            const on = voice === chosen;
            return (
              <Press
                key={voice}
                accessibilityRole="button"
                accessibilityLabel={`${voice}. ${VOICE_INFO[voice].detail}`}
                accessibilityState={{ selected: on }}
                onPress={() => choose(voice)}
                style={[styles.card, on && styles.cardOn]}>
                <VoiceFace voice={voice} width={size.faceLarge} />
                <View style={styles.name}>
                  <T variant="title3">{voice}</T>
                  {on ? <Icon name="check" size={size.iconSmall} color={colors.accentText} weight="semibold" /> : null}
                </View>
                <T variant="sub" color={colors.muted} center>{VOICE_INFO[voice].detail}</T>
              </Press>
            );
          })}
        </View>
        <T variant="caption" color={colors.muted} center>These voices and faces are made with AI.</T>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  root: { padding: space.xl, gap: space.lg, backgroundColor: colors.page },
  row: { flexDirection: 'row', gap: space.md },
  card: { flex: 1, alignItems: 'center', gap: space.sm, paddingVertical: space.xl, paddingHorizontal: space.md, borderRadius: radius.lg, borderWidth: size.border, borderColor: 'transparent', backgroundColor: colors.card },
  cardOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  name: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});
