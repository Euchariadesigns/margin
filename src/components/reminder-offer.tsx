/**
 * Shown once, right after the user's first completed session:
 * congratulations, and an offer to set a daily reminder.
 * The time starts at when they did that first session.
 *
 * TEMPORARY plain look and PLACEHOLDER COPY until the designs arrive.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Button, Linking } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { TimeField } from '@/components/time-field';
import { markReminderOffered, setReminderTime, type ReminderTime } from '@/data/settings';
import { ensureNotificationPermission } from '@/lib/notifications';
import { syncReminders } from '@/logic/reminders';

type Props = {
  suggestedTime: ReminderTime;
  onDone: () => void;
};

export function ReminderOffer({ suggestedTime, onDone }: Props) {
  const db = useSQLiteContext();
  const [time, setTime] = useState(suggestedTime);

  async function setReminder() {
    await setReminderTime(db, time);
    await markReminderOffered(db);
    const allowed = await ensureNotificationPermission();
    await syncReminders(db);
    if (!allowed) {
      Alert.alert(
        'Notifications are off',
        'Your reminder is saved, but Margin can’t send it until notifications are turned on in Settings.',
        [
          { text: 'Not now', style: 'cancel', onPress: onDone },
          {
            text: 'Open Settings',
            onPress: () => {
              Linking.openSettings();
              onDone();
            },
          },
        ],
      );
      return;
    }
    onDone();
  }

  async function notNow() {
    await markReminderOffered(db);
    onDone();
  }

  return (
    <PlainScreen>
      <PlainTitle>You finished your first session.</PlainTitle>
      <PlainText>
        Thinking gets easier with practice. Want a gentle reminder each day? Pick a time that suits
        you.
      </PlainText>
      <TimeField value={time} onChange={setTime} />
      <Button title="Set reminder" onPress={setReminder} />
      <Button title="Not now" onPress={notNow} />
    </PlainScreen>
  );
}
