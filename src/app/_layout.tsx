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
 * it fades to reveal the intro. On the website, browsers block sound until
 * a tap, so a first visit waits on "Tap to open" before the notebook
 * builds and the sounds play.
 *
 * Website: until the app has started, the page itself shows the same
 * paper and blue tile (public/index.html), so it's never blank. Only one
 * copy of Margin can hold the notes at a time: a newer copy takes them
 * over, and the older one says it's open in another window
 * (lib/one-copy.web.ts).
 *
 * Website: when Margin opens from the Home Screen for the first time with
 * progress carried over from the browser (lib/carry), it carries on from
 * there and greets them with the reminder offer.
 */
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, useColorScheme, View } from 'react-native';
import Animated, { Easing, FadeOut } from 'react-native-reanimated';

import { FirstOpenSounds } from '@/components/first-open-sounds';
import { OpeningTrouble } from '@/components/opening-trouble';
import { ReminderOffer } from '@/components/reminder-offer';
import { LAUNCH_ANIMATION_MS, LaunchScreen } from '@/components/launch-screen';
import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import { justCarriedIn, takeCarriedProgress, useProgressInAddress } from '@/lib/carry';
import { REMINDERS_AVAILABLE, setUpNotifications } from '@/lib/notifications';
import {
  notesOpened,
  removeBootScreen,
  useNotesAccess,
  useOpeningSlow,
} from '@/lib/one-copy';
import { prepareTimeUpSound } from '@/lib/time-up-sound';
import { useNotificationNavigation } from '@/lib/use-notification-navigation';
import { loadOpeningSounds, playTear, startOpeningSounds } from '@/lib/web-opening-sounds';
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
  // Website: only one copy of Margin can hold the notes (lib/one-copy).
  const access = useNotesAccess();
  const slow = useOpeningSlow();
  if (access === 'elsewhere' || access === 'blocked') return <OpeningTrouble kind={access} />;
  return (
    <View style={styles.fill}>
      {access === 'ok' && (
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={openDatabase}>
          <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
            <IntroGateProvider>
              <AppStack />
            </IntroGateProvider>
          </ThemeProvider>
        </SQLiteProvider>
      )}
      {slow && <OpeningTrouble kind="slow" />}
    </View>
  );
}

/** Sets up the database, then (website) brings in progress from the browser. */
async function openDatabase(db: SQLiteDatabase) {
  await migrateDatabase(db);
  await takeCarriedProgress(db);
  notesOpened();
}

function AppStack() {
  const { introSeen } = useIntroGate();
  const [fontsLoaded, fontError] = useFonts(fontsToLoad);
  // Website: just moved to the Home Screen with their progress? Welcome.
  const [welcome, setWelcome] = useState(() => (REMINDERS_AVAILABLE ? justCarriedIn() : null));
  // If a font fails to load, carry on with the phone's default font.
  // Website, first visit: wait for "Tap to open" (see the note at the top).
  const [tapped, setTapped] = useState(false);
  const waitForTap = Platform.OS === 'web' && introSeen === false && !tapped;
  // The launch build (and its timers) runs once we know it won't wait.
  const playing = Platform.OS !== 'web' || (introSeen !== null && !waitForTap);

  const [minPassed, setMinPassed] = useState(false);
  const [firstOpenMinPassed, setFirstOpenMinPassed] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timers = [
      setTimeout(() => setMinPassed(true), LAUNCH_MIN_MS),
      setTimeout(() => setFirstOpenMinPassed(true), FIRST_OPEN_MIN_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [playing]);
  const shownLongEnough = introSeen === false ? firstOpenMinPassed : minPassed;
  const ready = shownLongEnough && introSeen !== null && (fontsLoaded || fontError !== null);
  // Website, iPhone browser tab: keep their progress in the address (lib/carry).
  useProgressInAddress(ready && introSeen === true);

  // Website: load the opening sounds early; play the tear as the intro appears.
  useEffect(() => {
    if (Platform.OS === 'web' && introSeen === false) loadOpeningSounds();
  }, [introSeen]);
  useEffect(() => {
    if (Platform.OS === 'web' && ready && tapped) playTear();
  }, [ready, tapped]);

  function openFromTap() {
    startOpeningSounds(); // inside the tap, so the browser allows it
    setTapped(true);
  }

  if (ready && welcome) {
    return <ReminderOffer kind="welcome" suggestedTime={welcome} onDone={() => setWelcome(null)} />;
  }

  return (
    <View style={styles.fill}>
      {/* The phone app's opening sounds (the website's play from "Tap to open"). */}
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
            {/* "Set a reminder" from "Gap closed". */}
            <Stack.Screen
              name="reminder"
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
          <LaunchScreen
            onLayout={() => {
              SplashScreen.hideAsync();
              removeBootScreen();
            }}
            playing={playing}
            onTap={waitForTap ? openFromTap : undefined}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
