/**
 * The app's outer frame.
 * - The database is opened here once, so every screen can use it.
 * - "(tabs)" holds the two main areas: Practice and Notebook.
 * - "settings" is the small settings view, opened on top of the tabs.
 */
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import { setUpNotifications } from '@/lib/notifications';
import { useNotificationNavigation } from '@/lib/use-notification-navigation';

setUpNotifications();

export default function RootLayout() {
  const scheme = useColorScheme();
  useNotificationNavigation();
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
      <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        </Stack>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
