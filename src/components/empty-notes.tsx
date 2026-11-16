/**
 * Notes before the first note is saved: a blank page from Margin's blue
 * notebook, a line telling them how to get their first note, and a button
 * to today's question.
 */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BlankPage } from '@/components/blank-page';
import { PaperBackground } from '@/components/paper-background';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText } from '@/components/ui/text';
import { layout } from '@/theme/tokens';

export function EmptyNotes({ onFillWithSamples }: { onFillWithSamples?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <PaperBackground>
      <TopBar title="Notes" />
      <View style={[styles.screen, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.spacer} />
        <View style={styles.group}>
          <BlankPage />
          <BodyText style={[styles.center, styles.text]}>
            Your notes will live here. Answer today’s question to write your first one.
          </BodyText>
          <PillButton label="Today’s question" onPress={() => router.navigate('/')} />
          {/* Only while developing: fill Notes with sample notes to review the design. */}
          {__DEV__ && onFillWithSamples && (
            <TextButton label="Fill with sample notes (test)" onPress={onFillWithSamples} />
          )}
        </View>
        <View style={styles.spacerBelow} />
      </View>
    </PaperBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin },
  spacer: { flex: 1 },
  spacerBelow: { flex: 1.3 },
  group: { alignItems: 'center', gap: 24 },
  center: { textAlign: 'center' },
  text: { maxWidth: 260 },
});
