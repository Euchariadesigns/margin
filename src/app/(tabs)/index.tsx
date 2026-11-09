/**
 * Practice: today's prompt and the active session.
 * TEMPORARY plain screen until the Figma designs arrive. The wording here
 * is placeholder copy too.
 */
import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Button } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { formatCountdown } from '@/logic/session-stage';
import { usePractice } from '@/logic/use-practice';

export default function PracticeScreen() {
  const { loading, today, active, stage, actions } = usePractice();
  // "I'm done writing" opens the photo step. The camera arrives in Step 8.
  const [capturing, setCapturing] = useState(false);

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
            setCapturing(false);
            actions.stopSession();
          },
        },
      ],
    );
  }

  if (loading) return <PlainScreen>{null}</PlainScreen>;

  // A session is in progress.
  if (active && stage) {
    return (
      <PlainScreen>
        <PlainText>{active.promptText}</PlainText>

        {stage.stage === 'thinking' && (
          <PlainTitle>Thinking · {formatCountdown(stage.remainingMs)}</PlainTitle>
        )}

        {stage.stage === 'timeUp' && (
          <Button title="Start writing" onPress={actions.startWriting} />
        )}

        {stage.stage === 'writing' && !capturing && (
          <>
            <PlainText>Write in your notebook for as long as you need.</PlainText>
            <Button title="I’m done writing" onPress={() => setCapturing(true)} />
          </>
        )}

        {stage.stage === 'writing' && capturing && (
          <>
            <PlainText>The camera arrives in Step 8.</PlainText>
            {/* TEMPORARY: saves without a photo until the camera exists. */}
            <Button
              title="Save session (no photo yet)"
              onPress={async () => {
                await actions.saveSession(null);
                setCapturing(false);
              }}
            />
            <Button title="Back" onPress={() => setCapturing(false)} />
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
            Prompt {today.prompt.position + 1} · {today.prompt.levelName}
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
