/**
 * Notebook: saved page photos and a simple session history.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Button, ScrollView } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { promptOrder } from '@/content/prompt-order';
import { listSessions, saveCompletedSession, type SavedSession } from '@/data/sessions';
import { space } from '@/theme/tokens';

export default function NotebookScreen() {
  const db = useSQLiteContext();
  const [sessions, setSessions] = useState<SavedSession[]>([]);

  const reload = useCallback(() => {
    listSessions(db).then(setSessions);
  }, [db]);

  // Reload every time this tab is opened.
  useFocusEffect(reload);

  // TEMPORARY test helper (only while developing): saves a fake session
  // so we can check that saved data survives closing the app.
  async function saveTestSession() {
    const prompt = promptOrder[sessions.length % promptOrder.length];
    await saveCompletedSession(db, { prompt, photoUri: null });
    reload();
  }

  return (
    <PlainScreen>
      <PlainTitle>Notebook</PlainTitle>
      <PlainText>{sessions.length} saved sessions</PlainText>
      {__DEV__ && <Button title="Save a test session" onPress={saveTestSession} />}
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
