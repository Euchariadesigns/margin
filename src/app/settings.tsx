/**
 * Settings: the daily reminder, and sharing Margin.
 * TEMPORARY plain screen and PLACEHOLDER COPY until the designs arrive.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Button, Switch, View, StyleSheet } from 'react-native';

import { PlainScreen, PlainText } from '@/components/plain-screen';
import { TimeField } from '@/components/time-field';
import { getReminderTime, setReminderTime, type ReminderTime } from '@/data/settings';
import { ensureNotificationPermission } from '@/lib/notifications';
import { shareMargin } from '@/lib/share';
import { syncReminders } from '@/logic/reminders';
import { space } from '@/theme/tokens';

const DEFAULT_TIME: ReminderTime = { hour: 8, minute: 0 };

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [loaded, setLoaded] = useState(false);
  const [time, setTime] = useState<ReminderTime | null>(null);

  useEffect(() => {
    getReminderTime(db).then((saved) => {
      setTime(saved);
      setLoaded(true);
    });
  }, [db]);

  async function update(next: ReminderTime | null) {
    setTime(next);
    await setReminderTime(db, next);
    if (next) await ensureNotificationPermission();
    await syncReminders(db);
  }

  if (!loaded) return <PlainScreen edges={[]}>{null}</PlainScreen>;

  return (
    // No top edge: the "Settings" header bar already sits below the notch.
    <PlainScreen edges={[]}>
      <View style={styles.row}>
        <PlainText>Daily reminder</PlainText>
        <Switch value={time !== null} onValueChange={(on) => update(on ? DEFAULT_TIME : null)} />
      </View>
      {time && <TimeField value={time} onChange={update} />}
      <PlainText>No reminder is sent on days you’ve already practiced.</PlainText>

      <Button title="Share Margin" onPress={shareMargin} />
    </PlainScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.gap },
});
