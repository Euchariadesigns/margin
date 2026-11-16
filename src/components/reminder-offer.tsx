/**
 * Shown once, right after the first note is saved: "Same time tomorrow?"
 * (Figma draft: "set reminder (after first note)").
 *
 * - A preview of the alert they'll get, so they know what they're saying
 *   yes to before the phone asks for permission.
 * - The time starts at when they just practised: one tap to say yes.
 * - "Not now" is always there; it can be set later in Settings.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';
import { TimeField } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { BellIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline } from '@/components/ui/text';
import { markReminderOffered, setReminderTime, type ReminderTime } from '@/data/settings';
import { DAILY_REMINDER_TEXT, ensureNotificationPermission } from '@/lib/notifications';
import { syncReminders } from '@/logic/reminders';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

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
      <TopBar title="Day 1 · Gap closed" />
      <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.intro}>
          <Headline style={styles.headline}>Same time tomorrow?</Headline>
          <BodyText style={styles.center}>
            A gentle nudge each day, at the time you choose. No reminder on days you’ve already
            practised.
          </BodyText>
        </View>

        {/* What the alert will look like. */}
        <Card style={styles.alert}>
          <NotebookIcon size={38} />
          <View style={styles.alertText}>
            <View style={styles.alertTop}>
              <Text style={styles.alertTitle}>{DAILY_REMINDER_TEXT.title}</Text>
              <Text style={styles.alertTime}>now</Text>
            </View>
            <Text style={styles.alertBody}>{DAILY_REMINDER_TEXT.body}</Text>
          </View>
        </Card>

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
  screen: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 28, gap: 20 },
  intro: { gap: 12, paddingHorizontal: 21, marginBottom: 8 },
  headline: { fontSize: 36, lineHeight: 44 },
  center: { textAlign: 'center' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  alertText: { flex: 1, gap: 2 },
  alertTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  alertTitle: { ...rounded('semibold'), fontSize: 15, lineHeight: 20, color: brand.ink, flex: 1 },
  alertTime: { ...rounded('regular'), fontSize: 13, lineHeight: 18, color: brand.inkSoft },
  alertBody: { ...rounded('regular'), fontSize: 15, lineHeight: 20, color: brand.inkMuted },
  picker: { paddingVertical: 4, alignItems: 'center' },
  spacer: { flex: 1 },
  actions: { gap: 8, alignItems: 'center' },
});
