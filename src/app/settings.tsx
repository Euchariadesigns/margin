/**
 * Settings: the daily reminder time.
 * TEMPORARY plain screen until the Figma designs arrive.
 */
import { PlainScreen, PlainText } from '@/components/plain-screen';

export default function SettingsScreen() {
  return (
    // No top edge: the "Settings" header bar already sits below the notch.
    <PlainScreen edges={[]}>
      <PlainText>The daily reminder time will go here.</PlainText>
    </PlainScreen>
  );
}
