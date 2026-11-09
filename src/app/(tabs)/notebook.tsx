/**
 * Notebook: saved page photos and a simple session history.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Button, ScrollView } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { deleteAllSessions, listSessions, type SavedSession } from '@/data/sessions';
import { space } from '@/theme/tokens';

export default function NotebookScreen() {
  const db = useSQLiteContext();
  const [sessions, setSessions] = useState<SavedSession[]>([]);

  const reload = useCallback(() => {
    listSessions(db).then(setSessions);
  }, [db]);

  // Reload every time this tab is opened.
  useFocusEffect(reload);

  // TEMPORARY test helper (only while developing): wipes saved sessions
  // so progression can be tried again from prompt 1.
  async function deleteTestSessions() {
    await deleteAllSessions(db);
    reload();
  }

  return (
    <PlainScreen>
      <PlainTitle>Notebook</PlainTitle>
      <PlainText>{sessions.length} saved sessions</PlainText>
      {__DEV__ && <Button title="Delete all sessions (test)" onPress={deleteTestSessions} />}
      <ScrollView contentContainerStyle={{ gap: space.gap }}>
        {sessions.map((session) => (
          <PlainText key={session.id}>
            {session.day} · {session.thinkingMinutes} min{'\n'}
            {session.promptText}
          </PlainText>
        ))}
      </ScrollView>
    </PlainScreen>
  );
}
