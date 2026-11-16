/**
 * One note, opened full screen from Notes (or "See today's note").
 *
 * - The date at the top, the X to close.
 * - The photo of the page, big, then the question under it.
 * - "Retake photo" to replace a blurry one.
 * - A note saved without a photo shows a blank ruled page with the
 *   question on it, and "Add a photo of your page".
 *
 * Opened with ?photo=1 (from the ••• on a note), it goes straight to the
 * camera.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { longDate, NotePicture } from '@/components/note-visuals';
import { PaperBackground } from '@/components/paper-background';
import { PhotoFlow } from '@/components/photo-flow';
import { CameraIcon, CloseIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { QuestionText } from '@/components/ui/text';
import { deletePhoto, keepPhoto } from '@/data/photos';
import { getSession, setSessionPhoto, type SavedSession } from '@/data/sessions';
import { brand, layout } from '@/theme/tokens';

export default function NoteScreen() {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id: string; photo?: string }>();
  const id = Number(params.id);
  const straightToCamera = params.photo === '1';
  const [note, setNote] = useState<SavedSession | null>(null);
  const [capturing, setCapturing] = useState(straightToCamera);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    getSession(db, id).then((found) => {
      if (found) setNote(found);
      else router.back(); // deleted or unknown
    });
  }, [db, id]);
  useEffect(load, [load]);

  async function savePhoto(tempPhoto: string) {
    if (!note) return;
    setSaving(true);
    const name = keepPhoto(tempPhoto);
    try {
      await setSessionPhoto(db, note.id, name);
      if (note.photoUri) deletePhoto(note.photoUri);
      setNote({ ...note, photoUri: name });
      if (straightToCamera) router.back();
      else setCapturing(false);
    } catch {
      deletePhoto(name);
      Alert.alert('Couldn’t save', 'Something went wrong saving your photo. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!note) return <PaperBackground />;

  if (capturing) {
    return (
      <PhotoFlow
        onSave={savePhoto}
        onCancel={() => (straightToCamera ? router.back() : setCapturing(false))}
        saving={saving}
      />
    );
  }

  const hasPhoto = note.photoUri !== null;

  return (
    <PaperBackground>
      <StatusBar style="dark" />
      <TopBar
        title={longDate(note.day)}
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
      <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.page}>
          <NotePicture note={note} lines={8} />
          {!hasPhoto && (
            <View style={styles.onPage}>
              <QuestionText>{note.promptText}</QuestionText>
            </View>
          )}
        </View>
        {hasPhoto && <QuestionText style={styles.question}>{note.promptText}</QuestionText>}
        <View style={styles.actions}>
          {hasPhoto ? (
            <TextButton label="Retake photo" onPress={() => setCapturing(true)} />
          ) : (
            <PillButton
              label="Add a photo"
              icon={<CameraIcon />}
              onPress={() => setCapturing(true)}
            />
          )}
        </View>
      </View>
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 20, gap: 20 },
  // The page is 3:4; on small phones it gets a little shorter.
  page: {
    width: '100%',
    flexShrink: 1,
    aspectRatio: 3 / 4,
    alignSelf: 'center',
    borderRadius: layout.cardRadius,
    overflow: 'hidden',
    backgroundColor: brand.card,
    boxShadow: '0px 0px 0px 0.61px rgba(0, 0, 0, 0.04)',
  },
  onPage: {
    position: 'absolute',
    left: 24,
    right: 24,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  question: { fontSize: 20, lineHeight: 28 },
  actions: { flexGrow: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center' },
});
