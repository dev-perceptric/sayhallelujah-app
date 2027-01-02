import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Platform, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Group, Row, Screen } from '@/components/Controls';
import { HeaderText } from '@/components/HeaderText';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { showMenu } from '@/lib/pick';
import { showToast } from '@/lib/toast';
import { useCircles } from '@/lib/useCircles';
import { blockMember, CircleError, inviteMessage, leaveCircle, removeMember, renameCircle, resetInviteCode, type CircleMember } from '@/services/circles';
import { shareText } from '@/services/shareText';
import { colors, fonts, radius, size, space } from '@/theme';

const showError = (error: unknown) =>
  Alert.alert('Something went wrong', error instanceof CircleError ? error.message : 'Check your connection and try again.');

const joinedOn = (iso: string): string => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export default function CircleMembers() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { circles, loaded } = useCircles();
  const circle = circles.find((item) => item.id === id);

  if (!circle) {
    return <Screen>{loaded ? <T variant="sub" color={colors.muted} center>This circle is no longer available.</T> : null}</Screen>;
  }

  const invite = async () => {
    if (!(await shareText(inviteMessage(circle)))) showToast(`Invite code: ${circle.code}`, { icon: 'people' });
  };

  const newCode = () =>
    Alert.alert('Make a new invite code?', 'The old code stops working. People already in the circle stay in.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'New code',
        onPress: async () => {
          try {
            const code = await resetInviteCode(circle.id);
            showToast(`New code: ${code}`, { icon: 'refresh' });
          } catch (error) {
            showError(error);
          }
        },
      },
    ]);

  const saveName = async (name?: string) => {
    if (!name?.trim()) return;
    try {
      await renameCircle(circle.id, name);
      showToast('Circle renamed', { icon: 'check' });
    } catch (error) {
      showError(error);
    }
  };

  const rename = () => {
    if (Platform.OS !== 'ios') return;
    Alert.prompt('Rename circle', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Save', onPress: saveName }], 'plain-text', circle.name);
  };

  const leave = () =>
    Alert.alert(
      `Leave ${circle.name}?`,
      circle.members.length === 1
        ? 'You are the last person here, so the circle and its requests will be deleted.'
        : 'You will stop seeing its requests. You can join again with the invite code.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            try {
              await leaveCircle(circle.id);
              showToast(`You left ${circle.name}`, { icon: 'check' });
              router.dismissTo('/pray');
            } catch (error) {
              showError(error);
            }
          },
        },
      ],
    );

  const manage = (member: CircleMember) =>
    showMenu(member.name, [
      {
        label: `Block ${member.name}`,
        run: async () => {
          try {
            await blockMember(circle.id, member.id);
            showToast(`You won't see requests from ${member.name} anymore.`, { icon: 'check' });
          } catch (error) {
            showError(error);
          }
        },
      },
      ...(circle.owner ? [{
        label: `Remove ${member.name}`,
        destructive: true,
        run: async () => {
          try {
            await removeMember(circle.id, member.id);
            showToast(`${member.name} was removed`, { icon: 'check' });
          } catch (error) {
            showError(error);
          }
        },
      }] : []),
    ]);

  return (
    <>
      <Stack.Screen options={{ title: circle.name, headerRight: () => <HeaderText label="Done" strong onPress={() => router.back()} /> }} />
      <Screen>
        <View style={styles.invite}>
          <T variant="label" color={colors.muted}>Invite code</T>
          <T variant="title" style={styles.code} accessibilityLabel={`Invite code ${circle.code.split('').join(' ')}`}>{circle.code}</T>
          <Button label="Share invite" icon="share" onPress={invite} style={styles.stretch} />
          {circle.owner ? (
            <Press accessibilityRole="button" onPress={newCode} hitSlop={space.sm}>
              <T variant="sub" color={colors.accentText} style={styles.semibold}>Make a new code</T>
            </Press>
          ) : null}
        </View>

        <Group title={`${circle.members.length} ${circle.members.length === 1 ? 'member' : 'members'}`} footer={circle.owner ? 'Tap someone to block or remove them. People you block are never told.' : 'Tap someone to block them. They are never told.'}>
          {circle.members.map((member, index) => {
            const last = index === circle.members.length - 1;
            const canManage = !member.me;
            return (
              <Press key={member.id} disabled={!canManage} accessibilityRole={canManage ? 'button' : undefined} accessibilityLabel={member.name} onPress={() => manage(member)} style={styles.member}>
                <View style={styles.avatar}>
                  <T variant="sub" style={styles.semibold}>{member.name.charAt(0).toUpperCase()}</T>
                </View>
                <View style={styles.flex}>
                  <T variant="callout" style={styles.semibold}>{member.name}</T>
                  <T variant="caption" color={colors.muted}>{member.role === 'owner' ? 'Runs this circle' : `Joined ${joinedOn(member.joinedAt)}`}</T>
                </View>
                {last ? null : <View style={styles.line} />}
              </Press>
            );
          })}
        </Group>

        <Group>
          {circle.owner && Platform.OS === 'ios' ? <Row title="Rename circle" onPress={rename} /> : null}
          <Row title="Leave circle" danger onPress={leave} last />
        </Group>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: space.xxs },
  semibold: { fontFamily: fonts.sansSemibold },
  stretch: { alignSelf: 'stretch' },
  invite: { alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.card },
  code: { letterSpacing: space.xs },
  member: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: size.thumb, paddingHorizontal: space.lg },
  avatar: { width: size.avatar, height: size.avatar, borderRadius: radius.pill, backgroundColor: colors.peach, alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', left: space.lg, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: colors.line },
});
