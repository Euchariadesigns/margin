/**
 * Shown once, right after the first note is saved: "Same time tomorrow?"
 * (Figma: "set reminder (after first note)", 606:1948).
 *
 * - The time starts at when they just practised: one tap to say yes.
 * - "Not now" is always there; it can be set later in Settings.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { TimeField } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { BellIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline } from '@/components/ui/text';
import { markReminderOffered, setReminderTime, type ReminderTime } from '@/data/settings';
import { ensureNotificationPermission } from '@/lib/notifications';
import { syncReminders } from '@/logic/reminders';
import { layout } from '@/theme/tokens';

type Props = {
  suggestedTime: ReminderTime;
  onDone: () => void;
};

export function ReminderOffer({ suggestedTime, onDone }: Props) {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [time, setTime] = useState(suggestedTime);
  const [busy, setBusy] = useState(false);

  async function setReminder() {
    setBusy(true);
    await setReminderTime(db, time);
    await markReminderOffered(db);
    const allowed = await ensureNotificationPermission();
    await syncReminders(db);
    setBusy(false);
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
      <TopBar title="Gap closed" />
      <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.intro}>
          <Headline style={styles.headline}>Same time tomorrow?</Headline>
          <BodyText style={styles.center}>
            A gentle nudge each day, at the time you choose. No reminder on days you’ve already
            practised.
          </BodyText>
        </View>

        <Card style={styles.picker}>
          <TimeField value={time} onChange={setTime} variant="wheel" />
        </Card>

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
  spacer: { flex: 1 },
  actions: { gap: 8, alignItems: 'center', marginTop: 20 },
});
