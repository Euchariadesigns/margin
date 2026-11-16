/**
 * Small pieces shared by the Notes screens and the opened note.
 *
 * - NotePicture: the note's photo, or, for a note saved without one, a
 *   white page with a few pale ruled lines (the same lines as the empty
 *   Notes drawing), so it reads as "a page with no picture".
 * - Dates in the two styles used: "15 Nov, 2026" and "FRI, 28 APR".
 */
import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { photoUri } from '@/data/photos';
import type { SavedSession } from '@/data/sessions';
import { dateFromDayKey } from '@/logic/weeks';

export function NotePicture({
  note,
  lines = 4,
  style,
}: {
  note: SavedSession;
  /** How many ruled lines a note without a photo shows. */
  lines?: number;
  style?: StyleProp<ViewStyle>;
}) {
  if (note.photoUri) {
    return (
      <View style={[styles.fill, style]}>
        <Image
          source={{ uri: photoUri(note.photoUri) }}
          style={styles.fill}
          contentFit="cover"
          transition={150}
          accessibilityLabel="Photo of your page"
        />
      </View>
    );
  }
  return (
    <View style={[styles.fill, styles.blank, style]} accessibilityLabel="No photo">
      {Array.from({ length: lines }, (_, i) => (
        <View key={i} style={styles.line} />
      ))}
    </View>
  );
}

/** "15 Nov, 2026" */
export function longDate(day: string): string {
  const d = dateFromDayKey(day);
  return `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, ${d.getFullYear()}`;
}

/** "Fri, 28 Apr" (shown in capitals) */
export function shortDate(day: string): string {
  return dateFromDayKey(day).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  blank: {
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-evenly',
    paddingVertical: '16%',
    paddingHorizontal: '14%',
  },
  line: { height: 1.5, borderRadius: 1, backgroundColor: 'rgba(0, 122, 255, 0.18)' },
});
