/**
 * Practice: today's prompt and the active session.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { Link } from 'expo-router';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';
import { promptOrder } from '@/content/prompt-order';

export default function PracticeScreen() {
  // TEMPORARY preview: always shows the first prompt.
  // Step 5 (progression) will pick the real "today's prompt".
  const preview = promptOrder[0];

  return (
    <PlainScreen>
      <PlainTitle>Practice</PlainTitle>
      <PlainText>{preview.text}</PlainText>
      <PlainText>
        Thinking time: {preview.thinkingMinutes} min · {promptOrder.length} prompts loaded
      </PlainText>
      <Link href="/settings">
        <PlainText>Settings →</PlainText>
      </Link>
    </PlainScreen>
  );
}
