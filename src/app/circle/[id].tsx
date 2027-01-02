import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { HeaderText } from '@/components/HeaderText';
import { Icon } from '@/components/Icon';
import { FloatUp, PILL_RING_GROW, PulseRing } from '@/components/Motion';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { CRISIS_NOTE, DANGER, REPORT_REASONS, timeAgo } from '@/data/wall';
import { pick, showMenu } from '@/lib/pick';
import { showToast } from '@/lib/toast';
import { useCircleFeed, useCircles } from '@/lib/useCircles';
import { blockMember, CircleError, deleteCirclePost, inviteMessage, markCircleAnswered, reportCirclePost, setCirclePrayed, type Circle, type CirclePost } from '@/services/circles';
import { shareText } from '@/services/shareText';
import { colors, fonts, radius, size, space } from '@/theme';

/** How many faces show in the members strip before "+N". */
const FACES = 5;

const showError = (error: unknown) =>
  Alert.alert('Something went wrong', error instanceof CircleError ? error.message : 'Check your connection and try again.');

const plural = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

type Feed = ReturnType<typeof useCircleFeed>;

function RequestCard({ circleId, post, prayed, mine, owner, feed }: { circleId: string; post: CirclePost; prayed: boolean; mine: boolean; owner: boolean; feed: Feed }) {
  const [floats, setFloats] = useState(0);

  const pray = async () => {
    const next = !prayed;
    if (next) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setFloats((count) => count + 1);
    }
    feed.togglePrayed(post.id, next);
    try {
      await setCirclePrayed(post.id, next);
    } catch (error) {
      feed.togglePrayed(post.id, !next);
      showError(error);
    }
  };

  const saveAnswer = async (note: string) => {
    try {
      await markCircleAnswered(post.id, note);
      router.push({ pathname: '/celebrate', params: { kind: 'answered' } });
    } catch (error) {
      showError(error);
    }
  };

  const answer = () => {
    if (Platform.OS !== 'ios') {
      saveAnswer('');
      return;
    }
    Alert.prompt(
      'God answered this 🙌',
      'Add a short thank-you for everyone who prayed. They will get a note.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share', onPress: (note?: string) => saveAnswer(note ?? '') },
      ],
      'plain-text',
    );
  };

  const remove = () =>
    Alert.alert(mine ? 'Delete your request?' : `Remove ${post.name}'s request?`, 'It comes off the circle for everyone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCirclePost(post.id);
            showToast('Request deleted', { icon: 'check' });
          } catch (error) {
            showError(error);
          }
        },
      },
    ]);

  const report = async (reason: string) => {
    try {
      await reportCirclePost(post.id, reason);
      showToast('Thanks. We hid it and will take a look.', { icon: 'check' });
    } catch (error) {
      showError(error);
    }
    if (reason === DANGER) Alert.alert('Get help now', CRISIS_NOTE);
  };

  const block = async () => {
    try {
      await blockMember(circleId, post.authorId);
      showToast(`You won't see requests from ${post.name} anymore.`, { icon: 'check' });
    } catch (error) {
      showError(error);
    }
  };

  const options = [
    ...(mine && !post.answeredAt ? [{ label: '🙌 God answered this', run: answer }] : []),
    ...(mine ? [] : [
      { label: 'Report…', destructive: true, run: () => pick('Why are you reporting this?', REPORT_REASONS, report) },
      { label: `Block ${post.name}`, run: block },
    ]),
    ...(mine || owner ? [{ label: 'Delete', destructive: true, run: remove }] : []),
  ];

  return (
    <View style={styles.post}>
      <View style={styles.postHead}>
        <View style={styles.avatar}>
          <T variant="sub" style={styles.semibold}>{post.name.charAt(0).toUpperCase()}</T>
        </View>
        <View style={styles.flex}>
          <T variant="callout" style={styles.semibold}>{mine ? `${post.name} (you)` : post.name}</T>
          <T variant="caption" color={colors.muted}>{timeAgo(post.createdAt)}</T>
        </View>
        <Press accessibilityRole="button" accessibilityLabel={mine ? 'Options for your request' : 'Report or block'} onPress={() => showMenu(undefined, options)} style={styles.more}>
          <Icon name="more" color={colors.muted} size={size.icon} />
        </Press>
      </View>

      <T variant="quote">{post.text}</T>

      {post.answeredAt ? (
        <View style={styles.answeredNote}>
          <T variant="sub" color={colors.accentText} style={styles.semibold}>🙌 God answered this</T>
          {post.answerNote ? <T variant="callout">{post.answerNote}</T> : null}
        </View>
      ) : null}

      <View style={styles.postFoot}>
        <T variant="caption" color={colors.muted}>{plural(post.prayers, 'person', 'people')} prayed</T>
        {mine ? null : (
          <View>
            <PulseRing trigger={prayed} color={colors.accentText} grow={PILL_RING_GROW} />
            <Press
              accessibilityRole="button"
              accessibilityState={{ selected: prayed }}
              accessibilityLabel={prayed ? 'You prayed. Tap to undo.' : `Pray for ${post.name}`}
              onPress={pray}
              style={[styles.prayBtn, prayed && styles.prayBtnOn]}>
              <Icon name={prayed ? 'check' : 'hands'} size={size.iconSmall} color={prayed ? colors.onInk : colors.ink} />
              <T variant="sub" color={prayed ? colors.onInk : colors.ink} style={styles.semibold}>{prayed ? '🙏 Prayed' : 'I prayed'}</T>
            </Press>
            <FloatUp trigger={floats} emoji="🙏" />
          </View>
        )}
      </View>
    </View>
  );
}

function MembersStrip({ circle }: { circle: Circle }) {
  const extra = circle.members.length - FACES;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={`${plural(circle.members.length, 'member', 'members')}. See members and invite code.`}
      onPress={() => router.push({ pathname: '/circle/members', params: { id: circle.id } })}
      style={styles.strip}>
      <View style={styles.faces}>
        {circle.members.slice(0, FACES).map((member, index) => (
          <View key={member.id} style={[styles.face, index > 0 && styles.faceOverlap]}>
            <T variant="caption" style={styles.semibold}>{member.name.charAt(0).toUpperCase()}</T>
          </View>
        ))}
        {extra > 0 ? (
          <View style={[styles.face, styles.faceOverlap, styles.faceMore]}>
            <T variant="caption" style={styles.semibold}>+{extra}</T>
          </View>
        ) : null}
      </View>
      <T variant="sub" color={colors.muted} style={styles.flex}>{plural(circle.members.length, 'member', 'members')}</T>
      <Icon name="chevronRight" size={size.iconSmall} color={colors.muted} weight="semibold" />
    </Press>
  );
}

export default function CircleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, loaded: circlesLoaded } = useCircles();
  const circle = circles.find((item) => item.id === id);
  const feed = useCircleFeed(id);

  const invite = async () => {
    if (!circle) return;
    if (!(await shareText(inviteMessage(circle)))) showToast(`Invite code: ${circle.code}`, { icon: 'people' });
  };
  const ask = () => router.push({ pathname: '/circle/post', params: { id, name: circle?.name ?? '' } });

  if (circlesLoaded && !circle) {
    return (
      <View style={[styles.screen, styles.gone]}>
        <Stack.Screen options={{ title: '' }} />
        <T variant="title" center>This circle is no longer here</T>
        <T variant="sub" color={colors.muted} center>You may have left it, or the person who runs it removed you.</T>
        <Button label="Back to Pray" variant="outline" onPress={() => router.dismissTo('/pray')} style={styles.stretch} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={feed.refreshing} onRefresh={feed.refresh} tintColor={colors.muted} />}>
      <Stack.Screen
        options={{
          title: circle?.name ?? '',
          headerRight: () => <HeaderText label="Invite" strong onPress={invite} />,
        }}
      />
      {circle ? <MembersStrip circle={circle} /> : null}

      {circle && circle.members.length === 1 ? (
        <View style={styles.inviteCard}>
          <View style={styles.inviteIcon}><Icon name="people" color={colors.accentText} size={size.iconLarge} /></View>
          <T variant="headline" center>Invite your people</T>
          <T variant="sub" color={colors.muted} center>
            Send the invite code {circle.code} to family or friends. Once they join, you can pray for each other here.
          </T>
          <Button label="Share invite" icon="share" onPress={invite} style={styles.stretch} />
        </View>
      ) : null}

      <Button label="Ask for prayer" icon="plus" onPress={ask} />

      {!feed.loaded ? <ActivityIndicator color={colors.muted} style={styles.loading} /> : null}
      {feed.loaded && feed.error && feed.posts.length === 0 ? (
        <View style={styles.empty}>
          <T variant="headline" center>{"Couldn't load the circle"}</T>
          <T variant="sub" color={colors.muted} center>{feed.error}</T>
          <Button label="Try again" variant="outline" onPress={feed.refresh} style={styles.stretch} />
        </View>
      ) : null}
      {feed.loaded && !feed.error && feed.posts.length === 0 ? (
        <View style={styles.empty}>
          <T variant="headline" center>No requests yet 🕊️</T>
          <T variant="sub" color={colors.muted} center>Share what is on your heart. Everyone in the circle gets an alert so they can pray.</T>
        </View>
      ) : null}
      {feed.posts.map((post) => (
        <RequestCard
          key={post.id}
          circleId={id}
          post={post}
          prayed={feed.prayedFor.includes(post.id)}
          mine={post.authorId === feed.me}
          owner={circle?.owner ?? false}
          feed={feed}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { padding: space.lg, gap: space.md, paddingBottom: space.huge },
  gone: { alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl },
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  stretch: { alignSelf: 'stretch', marginTop: space.sm },
  loading: { marginVertical: space.xxl },
  strip: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.thumb, paddingHorizontal: space.lg, borderRadius: radius.md, backgroundColor: colors.card },
  faces: { flexDirection: 'row' },
  face: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center', borderWidth: size.border, borderColor: colors.card },
  faceOverlap: { marginLeft: -space.sm },
  faceMore: { backgroundColor: colors.fieldBg },
  inviteCard: { alignItems: 'center', gap: space.sm, padding: space.xl, borderRadius: radius.lg, backgroundColor: colors.card },
  inviteIcon: { width: size.thumb, height: size.thumb, borderRadius: radius.pill, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  empty: { alignItems: 'center', gap: space.sm, paddingVertical: space.xxl, paddingHorizontal: space.lg },
  post: { backgroundColor: colors.card, borderRadius: radius.md, padding: space.lg, gap: space.md },
  postHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  more: { width: size.touch, height: size.touch, alignItems: 'center', justifyContent: 'center', marginRight: -space.md },
  answeredNote: { gap: space.xxs, padding: space.md, borderRadius: radius.sm, backgroundColor: colors.peach },
  postFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  prayBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: size.chip, paddingHorizontal: space.md, borderRadius: radius.pill, borderWidth: size.hairline, borderColor: colors.line },
  prayBtnOn: { backgroundColor: colors.accentText, borderColor: colors.accentText },
});
