/**
 * Practice: today's prompt and the active session.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { Link } from 'expo-router';

import { PlainScreen, PlainText, PlainTitle } from '@/components/plain-screen';

export default function PracticeScreen() {
  return (
    <PlainScreen>
      <PlainTitle>Practice</PlainTitle>
      <PlainText>Today’s prompt and the thinking session will go here.</PlainText>
      <Link href="/settings">
        <PlainText>Settings →</PlainText>
      </Link>
    </PlainScreen>
  );
}
