/**
 * Settings, opened from the gear on Practice (Figma draft: "settings").
 *
 * - Thinking time: how long the timer runs (1 minute until they choose).
 * - Reminder: a daily reminder on or off, and its time.
 * - Share Margin: invite a friend (only an invitation, never their notes).
 * - A quiet promise at the bottom: notes never leave the phone.
 *   Pressing and holding it offers "Start over" (for testing the
 *   first-time experience; see logic/start-over).
 */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MinutesChoices, MinutesPill } from '@/components/minutes-choice';
import { PaperBackground } from '@/components/paper-background';
import { TimeField, TimePill } from '@/components/time-field';
import { Card } from '@/components/ui/card';
import { ChevronIcon, ShareIcon } from '@/components/ui/icons';
import { CloseButton } from '@/components/ui/round-button';
import { Toggle } from '@/components/ui/toggle';
import { TopBar } from '@/components/ui/top-bar';
import {
  getReminderTime,
  getThinkingMinutes,
  setReminderTime,
  setThinkingMinutes,
  THINKING_MINUTES_CHOICES,
  type ReminderTime,
} from '@/data/settings';
import {
  REMINDERS_AVAILABLE,
  REMINDERS_NEED_HOME_SCREEN,
  requestReminderPermission,
} from '@/lib/notifications';
import { shareMargin } from '@/lib/share';
import { useIntroGate } from '@/logic/intro-gate';
import { syncReminders } from '@/logic/reminders';
import { startOver } from '@/logic/start-over';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

const DEFAULT_TIME: ReminderTime = { hour: 8, minute: 0 };

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [loaded, setLoaded] = useState(false);
  const [time, setTime] = useState<ReminderTime | null>(null);
  const [choosingTime, setChoosingTime] = useState(false);
  const [minutes, setMinutes] = useState(1);
  const [choosingMinutes, setChoosingMinutes] = useState(false);
  const { replayIntro } = useIntroGate();

  /** Hidden: everything deleted, Margin opens like the very first time. */
  function offerStartOver() {
    const question = 'Start over?';
    const detail =
      'This deletes your notes and settings on this phone, and opens Margin like the very first time.';
    const go = async () => {
      await startOver(db);
      if (Platform.OS === 'web') window.location.replace('/');
      else await replayIntro();
    };
    if (Platform.OS === 'web') {
      if (window.confirm(`${question}\n\n${detail}`)) go();
      return;
    }
    Alert.alert(question, detail, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start over', style: 'destructive', onPress: go },
    ]);
  }

  useEffect(() => {
    Promise.all([getReminderTime(db), getThinkingMinutes(db)]).then(([saved, savedMinutes]) => {
      setTime(saved);
      setMinutes(savedMinutes);
      setLoaded(true);
    });
  }, [db]);

  async function chooseMinutes(next: number) {
    setMinutes(next);
    await setThinkingMinutes(db, next);
  }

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
        <View style={[styles.screen, { paddingBottom: insets.bottom + 44 }]}>
          <Group label="Thinking time" note="How long you think before you write.">
            <Card style={styles.card}>
              <Row label="Timer">
                <MinutesPill
                  value={minutes}
                  open={choosingMinutes}
                  onPress={() => setChoosingMinutes((open) => !open)}
                />
              </Row>
              {choosingMinutes && (
                <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)}>
                  <MinutesChoices
                    choices={THINKING_MINUTES_CHOICES}
                    value={minutes}
                    onChange={chooseMinutes}
                  />
                </Animated.View>
              )}
            </Card>
          </Group>

          {/* iPhone, in a browser tab: reminders need Margin on the Home Screen. */}
          {REMINDERS_NEED_HOME_SCREEN && (
            <Group label="Reminder" note="In your browser, tap Share, then Add to Home Screen.">
              <Card style={styles.card}>
                <Text style={[styles.rowLabel, styles.hint]}>
                  Add Margin to your Home Screen to get a daily reminder.
                </Text>
              </Card>
            </Group>
          )}
          {REMINDERS_AVAILABLE && (
            <Group label="Reminder" note="No reminder on days you’ve already practised.">
              <Card style={[styles.card, styles.roomyCard]}>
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
          <Pressable onLongPress={offerStartOver} delayLongPress={1500} accessible={false}>
            <Text style={styles.promise} selectable={false}>
              Your notes stay on this phone. They’re never uploaded.
            </Text>
          </Pressable>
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
  // The reminder card: a little more room above and below.
  roomyCard: { paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54 },
  rowLabel: { ...rounded('medium'), fontSize: 15, color: brand.ink, flex: 1 },
  hint: { paddingVertical: 14, lineHeight: 21 },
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
