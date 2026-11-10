/**
 * Practice: today's prompt and the active session.
 * TEMPORARY plain screen until the Figma designs arrive. The wording here
 * is placeholder copy too.
 */
import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Button, Image, StyleSheet } from 'react-native';

import { PageCamera } from '@/components/page-camera';
import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { ReminderOffer } from '@/components/reminder-offer';
import { discardTempPhoto } from '@/data/photos';
import type { ReminderTime } from '@/data/settings';
import { formatCountdown } from '@/logic/session-stage';
import { usePractice } from '@/logic/use-practice';

export default function PracticeScreen() {
  const { loading, today, active, stage, actions } = usePractice();
  // After "I'm done writing": the camera, then reviewing the photo.
  const [capturing, setCapturing] = useState(false);
  const [tempPhoto, setTempPhoto] = useState<string | null>(null);
  // After the very first session: congratulations + reminder offer.
  const [reminderOffer, setReminderOffer] = useState<ReminderTime | null>(null);

  function resetCapture() {
    if (tempPhoto) discardTempPhoto(tempPhoto);
    setTempPhoto(null);
    setCapturing(false);
  }

  async function save(photo: string | null) {
    try {
      const suggestedReminder = await actions.saveSession(photo);
      setTempPhoto(null);
      setCapturing(false);
      setReminderOffer(suggestedReminder);
    } catch {
      Alert.alert('Couldn’t save', 'Something went wrong saving your page. Please try again.');
    }
  }

  function confirmStop() {
    Alert.alert(
      'Stop this session?',
      'Your thinking time won’t be saved. You’ll get the same prompt next time.',
      [
        { text: 'Keep going', style: 'cancel' },
        {
          text: 'Stop session',
          style: 'destructive',
          onPress: () => {
            resetCapture();
            actions.stopSession();
          },
        },
      ],
    );
  }

  if (loading) return <PlainScreen>{null}</PlainScreen>;

  if (reminderOffer) {
    return <ReminderOffer suggestedTime={reminderOffer} onDone={() => setReminderOffer(null)} />;
  }

  // A session is in progress.
  if (active && stage) {
    return (
      <PlainScreen>
        <PlainText>{active.promptText}</PlainText>

        {stage.stage === 'thinking' && (
          <PlainTitle>Thinking · {formatCountdown(stage.remainingMs)}</PlainTitle>
        )}

        {stage.stage === 'timeUp' && (
          <>
            <PlainTitle>Go start writing.</PlainTitle>
            <Button title="Start writing" onPress={actions.startWriting} />
          </>
        )}

        {stage.stage === 'writing' && !capturing && (
          <>
            <PlainText>Write in your notebook for as long as you need.</PlainText>
            <Button title="I’m done writing" onPress={() => setCapturing(true)} />
          </>
        )}

        {stage.stage === 'writing' && capturing && !tempPhoto && (
          <>
            <PageCamera onCaptured={setTempPhoto} onSaveWithoutPhoto={() => save(null)} />
            <Button title="Back" onPress={resetCapture} />
          </>
        )}

        {stage.stage === 'writing' && tempPhoto && (
          <>
            <Image source={{ uri: tempPhoto }} style={styles.review} resizeMode="contain" />
            <Button
              title="Retake"
              onPress={() => {
                discardTempPhoto(tempPhoto);
                setTempPhoto(null);
              }}
            />
            <Button title="Save page" onPress={() => save(tempPhoto)} />
          </>
        )}

        <Button title="Stop session" onPress={confirmStop} />
      </PlainScreen>
    );
  }

  // No session in progress.
  return (
    <PlainScreen>
      <PlainTitle>Practice</PlainTitle>

      {today?.kind === 'ready' && (
        <>
          <PlainText>
            Day {today.dayNumber} · {today.prompt.levelName}
          </PlainText>
          <PlainText>{today.prompt.text}</PlainText>
          <Button title="Start thinking" onPress={() => actions.startThinking(today.prompt)} />
        </>
      )}

      {today?.kind === 'doneForToday' && (
        <PlainText>Done for today. Your next prompt arrives after midnight.</PlainText>
      )}

      {today?.kind === 'allDone' && <PlainText>New prompts are coming soon.</PlainText>}

      <Link href="/settings">
        <PlainText>Settings →</PlainText>
      </Link>
    </PlainScreen>
  );
}

const styles = StyleSheet.create({
  review: { flex: 1 },
});
