/**
 * The app's outer frame.
 * - The database is opened here once, so every screen can use it.
 * - "(tabs)" holds the two main areas: Practice and Notebook.
 * - "settings" is the small settings view, opened on top of the tabs.
 * - "intro" is the welcome write-up, available only until it's been seen.
 *   Once they tap Day 1, the app switches to the tabs for good.
 */
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import { setUpNotifications } from '@/lib/notifications';
import { useNotificationNavigation } from '@/lib/use-notification-navigation';
import { IntroGateProvider, useIntroGate } from '@/logic/intro-gate';

setUpNotifications();

export default function RootLayout() {
  const scheme = useColorScheme();
  useNotificationNavigation();
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <IntroGateProvider>
          <AppStack />
        </IntroGateProvider>
      </ThemeProvider>
    </SQLiteProvider>
  );
}

function AppStack() {
  const { introSeen } = useIntroGate();
  // Still checking (a split second on launch): show nothing yet, so the
  // intro doesn't flash for people who've already seen it.
  if (introSeen === null) return null;
  return (
    <Stack>
      <Stack.Protected guard={!introSeen}>
        <Stack.Screen name="intro" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={introSeen}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack.Protected>
    </Stack>
  );
}
