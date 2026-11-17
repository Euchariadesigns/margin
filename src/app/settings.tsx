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
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { TimeField, TimePill } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { ChevronIcon, ShareIcon } from '@/components/ui/icons';
import { CloseButton } from '@/components/ui/round-button';
import { Toggle } from '@/components/ui/toggle';
import { TopBar } from '@/components/ui/top-bar';
import { getReminderTime, setReminderTime, type ReminderTime } from '@/data/settings';
import {
  REMINDERS_AVAILABLE,
  REMINDERS_NEED_HOME_SCREEN,
  requestReminderPermission,
} from '@/lib/notifications';
import { shareMargin } from '@/lib/share';
import { syncReminders } from '@/logic/reminders';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

const DEFAULT_TIME: ReminderTime = { hour: 8, minute: 0 };

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = useState(false);
  const [time, setTime] = useState<ReminderTime | null>(null);
  const [choosingTime, setChoosingTime] = useState(false);

  useEffect(() => {
    getReminderTime(db).then((saved) => {
      setTime(saved);
      setLoaded(true);
    });
  }, [db]);

  async function update(next: ReminderTime | null) {
    // Ask first, straight from the tap: browsers only ask then.
    const asking = next ? requestReminderPermission() : null;
    setTime(next);
    if (!next) setChoosingTime(false);
    await setReminderTime(db, next);
    await asking;
    await syncReminders(db);
  }

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      <TopBar title="Settings" left={<CloseButton onPress={() => router.back()} label="Close" />} />
      {loaded && (
        <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
          {/* iPhone, in a Safari tab: reminders need Margin on the Home Screen. */}
          {REMINDERS_NEED_HOME_SCREEN && (
            <Group label="Reminder" note="In Safari, tap Share, then Add to Home Screen.">
              <Card style={styles.card}>
                <Text style={[styles.rowLabel, styles.hint]}>
                  Add Margin to your Home Screen to get a daily reminder.
                </Text>
              </Card>
            </Group>
          )}
          {REMINDERS_AVAILABLE && (
            <Group label="Reminder" note="No reminder on days you’ve already practised.">
              <Card style={styles.card}>
                <Row label="Daily reminder">
                  <Toggle
                    value={time !== null}
                    onChange={(on) => update(on ? DEFAULT_TIME : null)}
                    label="Daily reminder"
                  />
                </Row>
                {time && (
                  <>
                    <View style={styles.divider} />
                    <Row label="Time">
                      <TimePill
                        value={time}
                        onChange={update}
                        open={choosingTime}
                        onPress={() => setChoosingTime((open) => !open)}
                      />
                    </Row>
                    {/* iPhone: the wheel opens under the row, like Calendar. */}
                    {choosingTime && (
                      <Animated.View
                        entering={FadeIn.duration(200)}
                        exiting={FadeOut.duration(150)}>
                        <TimeField value={time} onChange={update} />
                      </Animated.View>
                    )}
                  </>
                )}
              </Card>
            </Group>
          )}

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
  hint: { paddingVertical: 16, lineHeight: 21 },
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
