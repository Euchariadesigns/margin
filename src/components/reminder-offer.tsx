/**
 * The offer of a daily reminder, in three places (`kind`):
 * - 'firstDay': once, right after the first note is saved.
 * - 'welcome': the first time Margin opens from the Home Screen with their
 *   progress carried over from the browser (website): "Welcome back".
 * - 'later': from "Set a reminder" on "Gap closed", for people who
 *   haven't set one (app/reminder).
 *
 * After the first note (Figma: "set reminder
 * (after first note)", 606:1948): first a well done for finishing their
 * first day, then the offer of a daily reminder.
 *
 * - The time starts at when they just practised: one tap to say yes.
 * - "Not now" is always there; it can be set later in Settings.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Linking, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { TimeField } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { BellIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline } from '@/components/ui/text';
import { markReminderOffered, setReminderTime, type ReminderTime } from '@/data/settings';
import { requestReminderPermission } from '@/lib/notifications';
import { syncReminders } from '@/logic/reminders';
import { layout } from '@/theme/tokens';

type Props = {
  suggestedTime: ReminderTime;
  onDone: () => void;
  kind?: 'firstDay' | 'welcome' | 'later';
};

const WORDS = {
  firstDay: {
    title: 'Day 1 done',
    headline: 'Well done.',
    body: 'That’s page one of your notebook. In a month, you’ll look back and see how your thinking has changed. Would you like a gentle reminder each day? It makes it easier to keep going.',
  },
  welcome: {
    title: 'Welcome back',
    headline: 'You’re all set.',
    body: 'Margin is on your Home Screen now, and your progress came with you. Would you like a gentle reminder each day? It makes it easier to keep going.',
  },
  later: {
    title: 'Reminder',
    headline: 'Make it a habit.',
    body: 'A gentle nudge each day makes it much easier to keep going. Pick a time that suits you.',
  },
};

export function ReminderOffer({ suggestedTime, onDone, kind = 'firstDay' }: Props) {
  const words = WORDS[kind];
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [time, setTime] = useState(suggestedTime);
  const [busy, setBusy] = useState(false);

  async function setReminder() {
    // Ask first, straight from the tap: browsers only ask then.
    const asking = requestReminderPermission();
    setBusy(true);
    await setReminderTime(db, time);
    await markReminderOffered(db);
    const allowed = await asking;
    await syncReminders(db);
    setBusy(false);
    if (!allowed && Platform.OS === 'web') {
      // The website can't open Settings, and has no pop-ups of its own.
      window.alert(
        'Your reminder is saved, but notifications are off for Margin. You can turn them on in Settings, under Notifications.',
      );
      onDone();
      return;
    }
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
    <PaperBackground>
      <TopBar title={words.title} />
      <View style={[styles.screen, { paddingBottom: insets.bottom + 44 }]}>
        <View style={styles.intro}>
          <Headline style={styles.headline}>{words.headline}</Headline>
          <BodyText style={styles.center}>{words.body}</BodyText>
        </View>

        <Card style={styles.picker}>
          <TimeField value={time} onChange={setTime} />
        </Card>
        <BodyText style={[styles.center, styles.note]}>
          No reminder on days you’ve already practised.
        </BodyText>

        <View style={styles.spacer} />
        <View style={styles.actions}>
          <PillButton
            label="Set reminder"
            icon={<BellIcon />}
            onPress={setReminder}
            disabled={busy}
          />
          <TextButton label="Not now" onPress={notNow} />
        </View>
      </View>
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 44 },
  // More room between the words and the time, like the Figma frame.
  intro: { gap: 12, paddingHorizontal: 21, marginBottom: 48 },
  headline: { fontSize: 36, lineHeight: 44 },
  center: { textAlign: 'center' },
  picker: { paddingVertical: 4, alignItems: 'center' },
  note: { fontSize: 12, lineHeight: 16, marginTop: 12 },
  spacer: { flex: 1 },
  actions: { gap: 8, alignItems: 'center', marginTop: 20 },
});
