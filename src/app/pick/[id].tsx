import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Empty, Progress, Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { spotifyUrl, trailerUrl, whereToWatchUrl, type Pick } from '@/lib/picks';
import { startAudioSession } from '@/services/audio';
import { pickById, usePicks } from '@/services/picks';
import { colors, fonts, radius, size, space } from '@/theme';

const SECONDS_PER_MINUTE = 60;
const PAD = 2;
/** Apple's previews are 30 seconds; this is only used until the real length loads. */
const PREVIEW_SECONDS = 30;
const COVER = size.verseCard;

const clock = (seconds: number) => `${Math.floor(seconds / SECONDS_PER_MINUTE)}:${`${Math.floor(seconds % SECONDS_PER_MINUTE)}`.padStart(PAD, '0')}`;

const open = (url: string | null) => {
  if (url) Linking.openURL(url);
};

export default function PickDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pick = pickById(usePicks(), id);

  return (
    <>
      <Stack.Screen options={{ headerRight: () => <HeaderText label="Done" strong onPress={() => router.back()} /> }} />
      <Screen contentStyle={styles.content}>
        {pick ? <Detail pick={pick} /> : <Empty title="Not found" body="This pick is no longer on the list." />}
      </Screen>
    </>
  );
}

function Detail({ pick }: { pick: Pick }) {
  const isSong = pick.kind === 'song';
  return (
    <>
      {pick.art ? (
        <Image source={{ uri: pick.art }} style={styles.cover} contentFit="cover" accessible={false} />
      ) : (
        <Photo name={pick.photo ?? 'dusk'} scrim="bottom" radius={radius.lg} style={[styles.cover, styles.filmCover]}>
          <Icon name="film" color={colors.white} size={size.iconLarge} />
        </Photo>
      )}
      <View style={styles.heading}>
        <T variant="label" color={colors.sageText} center>{isSong ? 'Song' : 'Film'} · {pick.topic}</T>
        <T variant="title" center accessibilityRole="header">{pick.title}</T>
        <T variant="callout" color={colors.muted} center>{isSong ? pick.artist : pick.year}</T>
      </View>
      <T variant="body" center style={styles.why}>{pick.why}</T>

      {isSong && pick.preview ? <Preview uri={pick.preview} title={pick.title} /> : null}

      {isSong ? (
        <View style={styles.actions}>
          <Button label="Listen on Apple Music" icon="music" onPress={() => open(pick.appleUrl)} />
          <Button label="Open in Spotify" variant="white" onPress={() => open(spotifyUrl(pick))} />
          <T variant="caption" color={colors.muted} center>Preview courtesy of Apple Music.</T>
        </View>
      ) : (
        <View style={styles.actions}>
          <Button label="Watch the trailer" icon="play" onPress={() => open(trailerUrl(pick))} />
          <Button label="Find where to watch" variant="white" onPress={() => open(whereToWatchUrl(pick))} />
        </View>
      )}
    </>
  );
}

/** Plays Apple's 30-second preview right here. It stops when the sheet closes. */
function Preview({ uri, title }: { uri: string; title: string }) {
  const player = useAudioPlayer({ uri });
  const status = useAudioPlayerStatus(player);
  const total = status.duration > 0 ? status.duration : PREVIEW_SECONDS;
  const ended = status.isLoaded && status.duration > 0 && status.currentTime >= status.duration;

  useEffect(() => {
    startAudioSession();
  }, []);

  const toggle = async () => {
    if (status.playing) {
      player.pause();
      return;
    }
    if (ended) await player.seekTo(0);
    player.play();
  };

  return (
    <View style={styles.preview}>
      <Press haptic accessibilityRole="button" accessibilityLabel={status.playing ? `Pause preview of ${title}` : `Play preview of ${title}`} onPress={toggle} style={styles.play}>
        <Icon name={status.playing ? 'pause' : 'play'} color={colors.white} />
      </Press>
      <View style={styles.previewBody}>
        <T variant="sub" style={styles.semibold}>{status.playing ? 'Playing preview' : 'Play a preview'}</T>
        <Progress value={Math.min(1, status.currentTime / total)} />
      </View>
      <T variant="caption" color={colors.muted}>{clock(Math.max(0, total - status.currentTime))}</T>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'stretch', gap: space.lg, paddingTop: space.xl },
  cover: { width: COVER, height: COVER, borderRadius: radius.lg, alignSelf: 'center', backgroundColor: colors.fieldBg },
  filmCover: { alignItems: 'center', justifyContent: 'center' },
  heading: { gap: space.xs },
  why: { paddingHorizontal: space.lg },
  semibold: { fontFamily: fonts.sansSemibold },
  preview: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: colors.white },
  play: { width: size.touch, height: size.touch, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  previewBody: { flex: 1, gap: space.sm },
  actions: { gap: space.sm },
});
