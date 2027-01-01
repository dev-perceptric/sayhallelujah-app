import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { BACKGROUND_LOOPS } from '@/data/sounds';
import { releaseBed, setBed, startAudioSession } from '@/services/audio';
import { colors, radius, size } from '@/theme';
import { Icon } from './Icon';
import { Press } from './Press';

/** Soft piano while you read. It starts when you ask for it, and stops when you leave the page. */
export function PianoButton() {
  const [playing, setPlaying] = useState(false);
  useEffect(() => releaseBed, []);

  const toggle = () => {
    const next = !playing;
    setPlaying(next);
    if (next) startAudioSession();
    setBed(next ? BACKGROUND_LOOPS.Piano : null, next);
  };

  return (
    <Press accessibilityRole="button" accessibilityLabel={playing ? 'Stop piano' : 'Play soft piano'} onPress={toggle} style={styles.button}>
      <Icon name={playing ? 'pause' : 'music'} color={colors.white} size={size.icon} />
    </Press>
  );
}

const styles = StyleSheet.create({
  button: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.tag, alignItems: 'center', justifyContent: 'center' },
});
