/**
 * Choosing a time of day.
 *
 * - TimeField "wheel" (Set reminder, and Settings while choosing): on
 *   iPhone, the spinning wheel right in the card. On Android, the time in
 *   big type; tapping it opens Android's clock.
 * - TimePill (Settings): a small grey pill showing the time, in Margin's
 *   own type so it matches the row beside it. On iPhone, tapping it opens
 *   the wheel under the row; on Android it opens Android's clock.
 */
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import type { ReminderTime } from '@/data/settings';
import { formatReminderTime } from '@/logic/reminders';
import { rounded } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

function toDate(value: ReminderTime) {
  const date = new Date();
  date.setHours(value.hour, value.minute, 0, 0);
  return date;
}

const fromDate = (picked: Date): ReminderTime => ({
  hour: picked.getHours(),
  minute: picked.getMinutes(),
});

function openAndroidClock(value: ReminderTime, onChange: (time: ReminderTime) => void) {
  DateTimePickerAndroid.open({
    value: toDate(value),
    mode: 'time',
    onValueChange: (_event: unknown, picked: Date) => onChange(fromDate(picked)),
  });
}

type Props = { value: ReminderTime; onChange: (time: ReminderTime) => void };

/** The big time chooser: the wheel on iPhone, big tappable time on Android. */
export function TimeField({ value, onChange }: Props) {
  if (Platform.OS === 'android') {
    return (
      <Pressable
        onPress={() => openAndroidClock(value, onChange)}
        accessibilityRole="button"
        accessibilityLabel={`Reminder time, ${formatReminderTime(value)}`}
        style={({ pressed }) => pressed && { opacity: 0.6 }}>
        <Text style={styles.bigTime}>{formatReminderTime(value)}</Text>
      </Pressable>
    );
  }
  return (
    <DateTimePicker
      value={toDate(value)}
      mode="time"
      display="spinner"
      // The cards are always white, even when the phone is in dark mode.
      themeVariant="light"
      onValueChange={(_event: unknown, picked: Date) => onChange(fromDate(picked))}
      style={styles.wheel}
    />
  );
}

/**
 * The small time pill for a settings row. On iPhone, `onPress` should show
 * or hide a TimeField under the row (`open` darkens the pill meanwhile).
 */
export function TimePill({
  value,
  onChange,
  onPress,
  open = false,
}: Props & { onPress: () => void; open?: boolean }) {
  return (
    <Pressable
      onPress={Platform.OS === 'android' ? () => openAndroidClock(value, onChange) : onPress}
      accessibilityRole="button"
      accessibilityLabel={`Reminder time, ${formatReminderTime(value)}`}
      accessibilityState={{ expanded: open }}
      hitSlop={8}
      style={({ pressed }) => [styles.pill, (open || pressed) && styles.pillOpen]}>
      <Text style={styles.pillText}>{formatReminderTime(value)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wheel: { alignSelf: 'stretch' },
  bigTime: {
    ...rounded('medium'),
    fontSize: 40,
    textAlign: 'center',
    color: brand.ink,
    paddingVertical: 24,
  },
  // Snug around the time, the same size of type as the row's label.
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
});
