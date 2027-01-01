import * as Haptics from 'expo-haptics';
import { router, type Href } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInUp, FadeOut, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PhotoKey } from '@/data/photos';
import { exploreOpen, hideExplore, showExplore, subscribeExplore } from '@/lib/explore';
import { quizFor } from '@/lib/quiz';
import { useGuideOpen } from '@/lib/useGuide';
import { useToday } from '@/lib/useToday';
import { colors, fonts, motion, radius, size, space } from '@/theme';
import { Icon } from './Icon';
import { Photo } from './Photo';
import { PillButton } from './PillButton';
import { Press } from './Press';
import { T } from './T';
import { QuickLinks } from './TodayCards';

/** Leaves some of the page in view below the menu, so it's clear where it came from. */
const MAX_SHARE = 0.9;
const BACKDROP = 'rgba(20,12,42,0.45)';

type Place = { title: string; photo: PhotoKey; href: Href };

/** Everything the app can do, in one place. */
const placesFor = (today: string): readonly { title: string; places: readonly Place[] }[] => [
  {
    title: 'Right now',
    places: [
      { title: 'Calm me now', photo: 'ocean', href: '/calm' },
      { title: 'Bible quiz', photo: quizFor(today).photo, href: '/quiz' },
      { title: 'One-minute prayers', photo: 'blackWomanPray', href: '/prayers/now' },
    ],
  },
  {
    title: 'Pray',
    places: [
      { title: 'Prayers by topic', photo: 'hands', href: '/library' },
      { title: 'My prayers', photo: 'grandpaPray', href: { pathname: '/pray', params: { show: 'mine', at: Date.now() } } },
      { title: 'Sleep stories', photo: 'nightLake', href: '/sleep' },
    ],
  },
  {
    title: 'Read and listen',
    places: [
      { title: "Today's devotional", photo: 'coffee', href: `/devotional/${today}` },
      { title: 'Bible plans', photo: 'bible', href: '/plans' },
      { title: 'Songs and films', photo: 'choir', href: '/watch' },
    ],
  },
  {
    title: 'With others',
    places: [
      { title: 'Prayer Wall', photo: 'couplePray', href: { pathname: '/pray', params: { show: 'wall', at: Date.now() } } },
      { title: 'Prayer circles', photo: 'friendsLaugh', href: { pathname: '/pray', params: { show: 'circles', at: Date.now() } } },
      { title: 'Send a blessing', photo: 'rose', href: '/blessing' },
    ],
  },
  {
    title: 'Your journey',
    places: [
      { title: 'Holy days', photo: 'threeCrosses', href: '/holy-days' },
      { title: 'Gratitude journal', photo: 'asianWomanJournal', href: '/me/journal' },
      { title: 'Weekly recap', photo: 'mountainDawnTwo', href: '/recap' },
    ],
  },
];

export const openExplore = () => {
  Haptics.selectionAsync();
  showExplore();
};

/** The labeled button, for screens with room at the top. */
export function ExplorePill({ onWhite }: { onWhite?: boolean }) {
  return <PillButton icon="chevronDown" label="Explore" trailing onWhite={onWhite} onPress={openExplore} />;
}

/** The small version, for a navigation bar. */
export function ExploreButton() {
  return (
    <Press accessibilityRole="button" accessibilityLabel="Explore everything in the app" onPress={openExplore} style={styles.headerButton}>
      <Icon name="grid" />
    </Press>
  );
}

/** Drops down from the top over whichever tab is open. Drawn once, in the root layout. */
export function ExploreMenu() {
  const open = useSyncExternalStore(subscribeExplore, exploreOpen, exploreOpen);
  return open ? <Panel /> : null;
}

function Panel() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const today = useToday();
  const guideOpen = useGuideOpen();

  const go = (href: Href) => {
    Haptics.selectionAsync();
    hideExplore();
    router.push(href, { withAnchor: true });
  };

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={hideExplore}>
      <Animated.View entering={FadeIn.duration(motion.base)} exiting={FadeOut.duration(motion.fast)} style={StyleSheet.absoluteFill}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close the menu" onPress={hideExplore} style={styles.backdrop} />
      </Animated.View>
      <Animated.View entering={FadeInUp.duration(motion.base)} exiting={FadeOutUp.duration(motion.fast)} style={[styles.panel, { maxHeight: height * MAX_SHARE, paddingTop: insets.top + space.xs }]}>
        <View style={styles.head}>
          <T variant="title" accessibilityRole="header">Explore</T>
          <Press accessibilityRole="button" accessibilityLabel="Close" onPress={hideExplore} style={styles.close}>
            <Icon name="close" size={size.iconSmall} weight="semibold" />
          </Press>
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.sections} showsVerticalScrollIndicator={false}>
          {guideOpen ? <QuickLinks links={[{ icon: 'chat', title: 'Chat with the Bible guide', detail: 'Ask about a verse, or share what is on your heart.', onPress: () => go('/ask') }]} /> : null}
          {placesFor(today).map((section) => (
            <View key={section.title} style={styles.section}>
              <T variant="label" color={colors.muted} accessibilityRole="header">{section.title}</T>
              <View style={styles.row}>
                {section.places.map((place) => (
                  <Press key={place.title} accessibilityRole="button" accessibilityLabel={place.title} onPress={() => go(place.href)} style={styles.place}>
                    <Photo name={place.photo} radius={radius.sm} style={styles.photo} />
                    <T variant="caption" center style={styles.label}>{place.title}</T>
                  </Press>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerButton: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: BACKDROP },
  panel: { backgroundColor: colors.page, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: space.xl, paddingRight: space.md },
  close: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 0 },
  sections: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xxl, gap: space.xl },
  section: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.md },
  place: { flex: 1, gap: space.sm },
  photo: { height: size.step },
  label: { fontFamily: fonts.sansSemibold },
});
