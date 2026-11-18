/**
 * Website only: the two quiet screens for when Margin can't open here.
 *
 * - "elsewhere": Margin is already open in another tab or window (or on
 *   the Home Screen), and only one copy can hold the notes at a time.
 *   "Use it here" takes them over (see lib/one-copy.web.ts).
 * - "blocked": something else still holds the notes and won't let go
 *   (a copy opened before Margin learned to hand over). Close it there,
 *   then "Try again".
 * - "slow": opening has taken far too long. "Try again" starts over.
 *
 * Same look as the launch screen: the paper, the blue notebook, words
 * underneath, one button.
 */
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';
import { PillButton } from '@/components/ui/pill-button';
import { BodyText, Headline } from '@/components/ui/text';
import { removeBootScreen, takeOverHere, tryAgain } from '@/lib/one-copy';
import { fontsToLoad } from '@/theme/fonts';
import { layout } from '@/theme/tokens';

const WORDS = {
  elsewhere: {
    headline: 'Margin is open in another window.',
    body: 'It can only be open in one place at a time, so your notes stay in step.',
    button: 'Use it here',
    onPress: takeOverHere,
  },
  blocked: {
    headline: 'Margin is open in another tab.',
    body: 'Close Margin in your other tabs and windows (or close your browser), then try again.',
    button: 'Try again',
    onPress: tryAgain,
  },
  slow: {
    headline: 'This is taking a while.',
    body: 'Margin is still opening. If it’s open in another tab, close it there, then try again.',
    button: 'Try again',
    onPress: tryAgain,
  },
} as const;

export function OpeningTrouble({ kind }: { kind: keyof typeof WORDS }) {
  const [fontsLoaded, fontError] = useFonts(fontsToLoad);
  const words = WORDS[kind];
  const fontsReady = fontsLoaded || fontError !== null;
  // The page's own loading picture stays until the words can be drawn.
  useEffect(() => {
    if (fontsReady) removeBootScreen();
  }, [fontsReady]);
  return (
    <View style={StyleSheet.absoluteFill}>
      <PaperBackground>
        {fontsReady && (
          <View style={styles.center}>
            <NotebookIcon size={49} />
            <Headline style={styles.headline}>{words.headline}</Headline>
            <BodyText style={styles.body}>{words.body}</BodyText>
            <View style={styles.button}>
              <PillButton label={words.button} onPress={words.onPress} />
            </View>
          </View>
        )}
      </PaperBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenMargin + 21,
    gap: 12,
  },
  headline: { fontSize: 32, lineHeight: 40, textAlign: 'center', marginTop: 12 },
  body: { textAlign: 'center' },
  button: { marginTop: 24 },
});
