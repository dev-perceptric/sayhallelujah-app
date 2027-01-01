import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card, styles as controls, Group, Screen, ToggleRow } from '@/components/Controls';
import { Press } from '@/components/Press';
import { T } from '@/components/T';
import { TimeField } from '@/components/TimeField';
import type { Clock } from '@/lib/clock';
import { DAYS_PER_WEEK } from '@/lib/reminderPlan';
import { openNotificationSettings, useReminderPermission } from '@/services/reminders';
import { actions, DEFAULT_PRAYER_TIME, useApp, type Reminders as ReminderSwitches } from '@/store/app';
import { colors, radius, size, space } from '@/theme';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
/** Monday first, to match the streak week on the Today tab. Values are JavaScript weekdays, where 0 is Sunday. */
const WEEK_ORDER = Array.from({ length: DAYS_PER_WEEK }, (_, index) => (index + 1) % DAYS_PER_WEEK);

function TimeRow({ title, value, onChange, last }: { title: string; value: Clock; onChange: (value: Clock) => void; last?: boolean }) {
  return (
    <View style={controls.row}>
      <T variant="body" style={controls.flex}>{title}</T>
      <TimeField value={value} onChange={onChange} label={title} />
      {last ? null : <View style={controls.rowLine} />}
    </View>
  );
}

function DayPicker({ days, last }: { days: boolean[]; last?: boolean }) {
  return (
    <View style={styles.days}>
      {WEEK_ORDER.map((weekday) => {
        const on = Boolean(days[weekday]);
        const name = WEEKDAY_NAMES[weekday] ?? '';
        return (
          <Press
            key={weekday}
            haptic
            onPress={() => actions.togglePrayerDay(weekday)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            accessibilityLabel={name}
            style={[styles.day, on && styles.dayOn]}
          >
            <T variant="headline" color={on ? colors.white : colors.muted}>{name.charAt(0)}</T>
          </Press>
        );
      })}
      {last ? null : <View style={controls.rowLine} />}
    </View>
  );
}

export default function Reminders() {
  const state = useApp((s) => s);
  const { reminders, prayerDays, prayerTimes, sameTime, eveningTime, weeklyRecap } = state;
  const [permission, ask] = useReminderPermission();
  const daily = reminders.morning;
  const activeDays = WEEK_ORDER.filter((weekday) => prayerDays[weekday]);

  const turn = async (key: keyof ReminderSwitches, on: boolean) => {
    actions.setReminder(key, on);
    if (on && permission === 'undetermined') await ask();
  };

  return (
    <Screen>
      {permission === 'denied' ? (
        <Card style={styles.notice}>
          <T variant="headline">🔕 Notifications are off</T>
          <T variant="callout" color={colors.muted}>Your phone is blocking reminders from SayHallelujah. Turn on notifications in Settings and they will start again.</T>
          <Button label="Open Settings" variant="outline" onPress={openNotificationSettings} />
        </Card>
      ) : null}

      <Group title="Daily prayer 🙏" footer="We skip the reminder on days you've already prayed.">
        <ToggleRow title="Remind me to pray" value={daily} onChange={(on) => turn('morning', on)} last={!daily} />
        {daily ? <DayPicker days={prayerDays} /> : null}
        {daily ? <ToggleRow title="Same time every day" value={sameTime} onChange={actions.setSameTime} last={activeDays.length === 0} /> : null}
        {daily && sameTime && activeDays.length > 0 ? (
          <TimeRow title="Time" value={prayerTimes[activeDays[0] ?? 0] ?? DEFAULT_PRAYER_TIME} onChange={actions.setPrayerTimeForAll} last />
        ) : null}
        {daily && !sameTime
          ? activeDays.map((weekday, index) => (
              <TimeRow
                key={weekday}
                title={WEEKDAY_NAMES[weekday] ?? ''}
                value={prayerTimes[weekday] ?? DEFAULT_PRAYER_TIME}
                onChange={(time) => actions.setPrayerTime(weekday, time)}
                last={index === activeDays.length - 1}
              />
            ))
          : null}
      </Group>

      <Group title="Evening nudge 🌙" footer="Only on days you haven't prayed yet. It helps keep your streak alive.">
        <ToggleRow title="Remind me in the evening" value={reminders.evening} onChange={(on) => turn('evening', on)} last={!reminders.evening} />
        {reminders.evening ? <TimeRow title="Time" value={eveningTime} onChange={actions.setEveningTime} last /> : null}
      </Group>

      <Group title="Prayer Wall 🕊️" footer="Get a note when someone prays for your request, and when a request you prayed for is answered.">
        <ToggleRow title="Prayer Wall alerts" value={reminders.wall} onChange={(on) => turn('wall', on)} last />
      </Group>

      <Group title="Weekly recap 📊" footer="A short look back at your week, Sundays at 7:00 PM.">
        <ToggleRow
          title="Sunday recap"
          value={weeklyRecap}
          onChange={async (on) => {
            actions.setWeeklyRecap(on);
            if (on && permission === 'undetermined') await ask();
          }}
          last
        />
      </Group>

      {permission === 'unsupported' ? (
        <T variant="sub" color={colors.muted} center style={styles.web}>{"Reminders work in the iPhone app. This preview can't send them."}</T>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { gap: space.sm },
  days: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.xs },
  day: { width: size.touch - space.xs, height: size.touch - space.xs, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.page },
  dayOn: { backgroundColor: colors.accent },
  web: { marginTop: space.md },
});
