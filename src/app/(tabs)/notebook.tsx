/**
 * Notebook: saved page photos and a simple session history.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Button, Image, ScrollView, StyleSheet, View } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { deleteAllPhotos, photoUri } from '@/data/photos';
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
  // and their photos so progression can be tried again from prompt 1.
  async function deleteTestSessions() {
    await deleteAllSessions(db);
    deleteAllPhotos();
    reload();
  }

  return (
    <PlainScreen>
      <PlainTitle>Notebook</PlainTitle>
      <PlainText>{sessions.length} saved sessions</PlainText>
      {__DEV__ && <Button title="Delete all sessions (test)" onPress={deleteTestSessions} />}
      <ScrollView contentContainerStyle={{ gap: space.gap }}>
        {sessions.map((session) => (
          <View key={session.id} style={styles.entry}>
            <PlainText>
              {session.day} · {session.thinkingMinutes} min{'\n'}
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
      </ScrollView>
    </PlainScreen>
  );
}

const styles = StyleSheet.create({
  entry: { gap: space.gap / 2 },
  thumb: { width: 96, height: 128 },
});
