/**
 * Notes: saved pages, grouped by week (Monday to Sunday), with a short
 * summary of each week. "This week" is always at the top.
 * TEMPORARY plain screen until the Figma designs arrive. Wording is
 * placeholder copy too.
 */
import { Link, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Button, Image, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyNotes } from '@/components/empty-notes';
import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { deleteAllPhotos, photoUri } from '@/data/photos';
import { deleteAllSessions, listSessions, type SavedSession } from '@/data/sessions';
import { resetReminderSettings } from '@/data/settings';
import { useIntroGate } from '@/logic/intro-gate';
import { syncReminders } from '@/logic/reminders';
import { localDayKey } from '@/lib/dates';
import { dateFromDayKey, groupByWeek, weekRelation, weekStartKey, type Week } from '@/logic/weeks';
import { space } from '@/theme/tokens';

const weekday = (dayKey: string) =>
  dateFromDayKey(dayKey).toLocaleDateString(undefined, { weekday: 'short' });
const shortDate = (dayKey: string) =>
  dateFromDayKey(dayKey).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function weekTitle(week: Week, today: string): string {
  const relation = weekRelation(week.weekStart, today);
  if (relation === 'thisWeek') return 'This week';
  if (relation === 'lastWeek') return 'Last week';
  return `Week of ${shortDate(week.weekStart)}`;
}

export default function NotesScreen() {
  const db = useSQLiteContext();
  // null while loading, so the empty screen doesn't flash.
  const [sessions, setSessions] = useState<SavedSession[] | null>(null);
  const { replayIntro } = useIntroGate();

  const reload = useCallback(() => {
    listSessions(db).then(setSessions);
  }, [db]);

  // Reload every time this tab is opened.
  useFocusEffect(reload);

  // TEMPORARY test helper (only while developing): wipes saved sessions,
  // their photos and reminder settings, and shows the welcome intro again,
  // so the whole first-time experience can be tried again from the start.
  async function deleteTestSessions() {
    await deleteAllSessions(db);
    deleteAllPhotos();
    await resetReminderSettings(db);
    await syncReminders(db);
    await replayIntro();
  }

  if (sessions === null) return null;
  // No notes yet: the designed empty screen.
  if (sessions.length === 0) return <EmptyNotes />;

  const today = localDayKey();
  const weeks = groupByWeek(sessions);
  // Always show "This week" first, even before any page is written.
  if (weeks[0]?.weekStart !== weekStartKey(today)) {
    weeks.unshift({
      weekStart: weekStartKey(today),
      sessions: [],
      pageCount: 0,
      daysPracticed: [],
    });
  }

  return (
    <PlainScreen>
      <PlainTitle>Notes</PlainTitle>
      {/* Settings lives here until it gets its place in the designs. */}
      <Link href="/settings">
        <PlainText>Settings →</PlainText>
      </Link>
      {__DEV__ && <Button title="Start over as a new user (test)" onPress={deleteTestSessions} />}
      <ScrollView contentContainerStyle={styles.list}>
        {weeks.map((week) => (
          <View key={week.weekStart} style={styles.week}>
            <PlainTitle>{weekTitle(week, today)}</PlainTitle>
            <PlainText>
              {week.pageCount === 0
                ? 'No pages yet this week.'
                : `${week.pageCount === 1 ? '1 page' : `${week.pageCount} pages`} · ${week.daysPracticed
                    .map(weekday)
                    .join(', ')}`}
            </PlainText>
            {week.sessions.map((session) => (
              <View key={session.id} style={styles.entry}>
                <PlainText>
                  {weekday(session.day)} {shortDate(session.day)} · {session.thinkingMinutes} min
                  {'\n'}
                  {session.promptText}
                </PlainText>
                {session.photoUri && (
                  <Image
                    source={{ uri: photoUri(session.photoUri) }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                )}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </PlainScreen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.screen },
  week: { gap: space.gap },
  entry: { gap: space.gap / 2 },
  thumb: { width: 96, height: 128 },
});
