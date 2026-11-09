/**
 * Practice: today's prompt and the active session.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { Link } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Button } from 'react-native';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { saveCompletedSession } from '@/data/sessions';
import { useTodayState } from '@/logic/use-today-state';

export default function PracticeScreen() {
  const db = useSQLiteContext();
  const { state, refresh } = useTodayState();

  return (
    <PlainScreen>
      <PlainTitle>Practice</PlainTitle>

      {state?.kind === 'ready' && (
        <>
          <PlainText>
            Prompt {state.prompt.position + 1} · {state.prompt.levelName} ·{' '}
            {state.prompt.thinkingMinutes} min
          </PlainText>
          <PlainText>{state.prompt.text}</PlainText>
          {/* TEMPORARY test helper until the real session flow (Step 6). */}
          {__DEV__ && (
            <Button
              title="Complete this session (test)"
              onPress={async () => {
                await saveCompletedSession(db, { prompt: state.prompt, photoUri: null });
                refresh();
              }}
            />
          )}
        </>
      )}

      {state?.kind === 'doneForToday' && (
        <PlainText>Done for today. Your next prompt arrives after midnight.</PlainText>
      )}

      {state?.kind === 'allDone' && <PlainText>New prompts are coming soon.</PlainText>}

      <Link href="/settings">
        <PlainText>Settings →</PlainText>
      </Link>
    </PlainScreen>
  );
}
