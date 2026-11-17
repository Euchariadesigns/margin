/**
 * The app's outer frame.
 * - The database is opened here once, so every screen can use it.
 * - "(tabs)" holds the two main areas: Practice and Notes.
 * - "settings" slides up from the gear on Practice.
 * - "note/[id]" is one note, opened full screen from Notes.
 * - "session" is a thinking + writing session, full screen over the tabs.
 * - "intro" is the welcome write-up, available only until it's been seen.
 *   Once they tap "Get started", the app switches to the tabs for good.
 *
 * On launch, the blue notebook stays on screen (first the phone's own
 * launch screen, then ours with the paper texture) until the fonts are
 * loaded and we know whether to show the intro, and the notebook has
 * finished building itself. Then it fades away.
 * On the very first open only, soft piano notes play, then a paper tear as
 * it fades to reveal the intro.
 */
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, useColorScheme, View } from 'react-native';
import Animated, { Easing, FadeOut } from 'react-native-reanimated';

import { FirstOpenSounds } from '@/components/first-open-sounds';
import { LAUNCH_ANIMATION_MS, LaunchScreen } from '@/components/launch-screen';
import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import { setUpNotifications } from '@/lib/notifications';
import { prepareTimeUpSound } from '@/lib/time-up-sound';
import { useNotificationNavigation } from '@/lib/use-notification-navigation';
import { IntroGateProvider, useIntroGate } from '@/logic/intro-gate';
import { fontsToLoad } from '@/theme/fonts';

/** The launch screen stays until the notebook has built itself, plus a beat. */
const LAUNCH_MIN_MS = LAUNCH_ANIMATION_MS + 250;
/** A little longer on the very first open, to let the piano start. */
const FIRST_OPEN_MIN_MS = LAUNCH_ANIMATION_MS + 450;

SplashScreen.preventAutoHideAsync();
setUpNotifications();
prepareTimeUpSound();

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
  const [fontsLoaded, fontError] = useFonts(fontsToLoad);
  // If a font fails to load, carry on with the phone's default font.
  const [minPassed, setMinPassed] = useState(false);
  const [firstOpenMinPassed, setFirstOpenMinPassed] = useState(false);
  useEffect(() => {
    const timers = [
      setTimeout(() => setMinPassed(true), LAUNCH_MIN_MS),
      setTimeout(() => setFirstOpenMinPassed(true), FIRST_OPEN_MIN_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);
  const shownLongEnough = introSeen === false ? firstOpenMinPassed : minPassed;
  const ready = shownLongEnough && introSeen !== null && (fontsLoaded || fontError !== null);

  return (
    <View style={styles.fill}>
      {/* Not on the web: browsers block sound before the first tap. */}
      {introSeen === false && Platform.OS !== 'web' && <FirstOpenSounds revealing={ready} />}
      {ready && (
        <Stack>
          <Stack.Protected guard={!introSeen}>
            <Stack.Screen name="intro" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={introSeen}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            {/* Settings slides up over Practice; the X closes it. */}
            <Stack.Screen
              name="settings"
              options={{ headerShown: false, presentation: 'fullScreenModal' }}
            />
            {/* One note, full screen. */}
            <Stack.Screen
              name="note/[id]"
              options={{ headerShown: false, presentation: 'fullScreenModal' }}
            />
            {/* The session: full screen, no tab bar, fades in so the
                question can glide across from Practice. */}
            <Stack.Screen
              name="session"
              options={{
                headerShown: false,
                presentation: 'fullScreenModal',
                animation: 'fade',
                gestureEnabled: false,
              }}
            />
          </Stack.Protected>
        </Stack>
      )}
      {!ready && (
        <Animated.View
          style={StyleSheet.absoluteFill}
          exiting={FadeOut.duration(600).easing(Easing.out(Easing.quad))}>
          {/* Ours is drawn identically underneath, so hiding the phone's
              launch screen is seamless. */}
          <LaunchScreen onLayout={() => SplashScreen.hideAsync()} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
