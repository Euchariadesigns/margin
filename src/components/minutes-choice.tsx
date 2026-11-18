/**
 * Choosing the thinking time (Settings).
 *
 * - MinutesPill: the small grey pill on the "Thinking time" row, like the
 *   reminder's time pill. Tapping it shows or hides the choices.
 * - MinutesChoices: a row of the same pills under it, one per choice; the
 *   chosen one is dark.
 *
 * Plain pills rather than a wheel, so it works the same on iPhone,
 * Android and the website.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { rounded } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

export const minutesLabel = (minutes: number) => `${minutes} min`;

export function MinutesPill({
  value,
  open,
  onPress,
}: {
  value: number;
  open: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Thinking time, ${value === 1 ? '1 minute' : `${value} minutes`}`}
      accessibilityState={{ expanded: open }}
      hitSlop={8}
      style={({ pressed }) => [styles.pill, (open || pressed) && styles.pillOpen]}>
      <Text style={styles.pillText}>{minutesLabel(value)}</Text>
    </Pressable>
  );
}

export function MinutesChoices({
  choices,
  value,
  onChange,
}: {
  choices: readonly number[];
  value: number;
  onChange: (minutes: number) => void;
}) {
  return (
    <View style={styles.choices} accessibilityRole="radiogroup">
      {choices.map((minutes) => {
        const chosen = minutes === value;
        return (
          <Pressable
            key={minutes}
            onPress={() => onChange(minutes)}
            accessibilityRole="radio"
            accessibilityState={{ checked: chosen }}
            accessibilityLabel={minutes === 1 ? '1 minute' : `${minutes} minutes`}
            style={({ pressed }) => [
              styles.pill,
              chosen ? styles.chosen : pressed && styles.pillOpen,
            ]}>
            <Text style={[styles.pillText, chosen && styles.chosenText]}>
              {minutesLabel(minutes)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // The same pill as the reminder time (components/time-field).
  pill: {
    backgroundColor: brand.fill,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillOpen: { backgroundColor: '#E8E8E8' },
  pillText: {
    ...rounded('medium'),
    fontSize: 15,
    lineHeight: 20,
    color: brand.ink,
    fontVariant: ['tabular-nums'],
  },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 14 },
  chosen: { backgroundColor: brand.ink },
  chosenText: { color: brand.onButton },
});
