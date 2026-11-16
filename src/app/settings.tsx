/**
 * Settings, opened from the gear on Practice (Figma draft: "settings").
 *
 * - Reminder: a daily reminder on or off, and its time.
 * - Share Margin: invite a friend (only an invitation, never their notes).
 * - A quiet promise at the bottom: notes never leave the phone.
 */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { TimeField } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { ChevronIcon, CloseIcon, ShareIcon } from '@/components/ui/icons';
import { TopBar } from '@/components/ui/top-bar';
import { getReminderTime, setReminderTime, type ReminderTime } from '@/data/settings';
import { ensureNotificationPermission } from '@/lib/notifications';
import { shareMargin } from '@/lib/share';
import { syncReminders } from '@/logic/reminders';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

const DEFAULT_TIME: ReminderTime = { hour: 8, minute: 0 };
const SWITCH_ON = '#34C759';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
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

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      <TopBar
        title="Settings"
        left={
          <Pressable
            onPress={() => router.back()}
            hitSlop={16}
            accessibilityRole="button"
            accessibilityLabel="Close">
            <CloseIcon />
          </Pressable>
        }
      />
      {loaded && (
        <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
          <Group label="Reminder" note="No reminder on days you’ve already practised.">
            <Card style={styles.card}>
              <Row label="Daily reminder">
                <Switch
                  value={time !== null}
                  onValueChange={(on) => update(on ? DEFAULT_TIME : null)}
                  trackColor={{ true: SWITCH_ON }}
                  accessibilityLabel="Daily reminder"
                />
              </Row>
              {time && (
                <>
                  <View style={styles.divider} />
                  <Row label="Time">
                    <TimeField value={time} onChange={update} variant="pill" />
                  </Row>
                </>
              )}
            </Card>
          </Group>

          <Group
            label="Margin"
            note="Invite a friend to close the gap. Your notes are never shared.">
            <Card style={styles.card}>
              <Pressable
                onPress={shareMargin}
                accessibilityRole="button"
                style={({ pressed }) => pressed && { opacity: 0.5 }}>
                <Row label="Share Margin" icon={<ShareIcon />}>
                  <ChevronIcon />
                </Row>
              </Pressable>
            </Card>
          </Group>

          <View style={styles.spacer} />
          <Text style={styles.promise}>Your notes stay on this phone. Nothing is uploaded.</Text>
        </View>
      )}
    </PaperBackground>
  );
}

/** A small label, a card, and a note under it. */
function Group({ label, note, children }: { label: string; note: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupLabel}>{label}</Text>
      {children}
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

function Row({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.row}>
      {icon}
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 28, gap: 28 },
  group: { gap: 8 },
  groupLabel: {
    ...rounded('semibold'),
    fontSize: 12,
    lineHeight: 16,
    color: brand.inkSoft,
    paddingHorizontal: 16,
  },
  note: {
    ...rounded('regular'),
    fontSize: 12,
    lineHeight: 16,
    color: brand.inkSoft,
    paddingHorizontal: 16,
  },
  card: { paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 },
  rowLabel: { ...rounded('medium'), fontSize: 15, color: brand.ink, flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: brand.hairline },
  spacer: { flex: 1 },
  promise: {
    ...rounded('regular'),
    fontSize: 12,
    lineHeight: 16,
    color: brand.inkSoft,
    textAlign: 'center',
  },
});
