/**
 * Choosing a time of day, with the phone's own time picker.
 *
 * - "wheel" (set reminder screen): on iPhone, the spinning wheel right in
 *   the card. On Android, the time in big type; tapping it opens
 *   Android's clock.
 * - "pill" (Settings): on iPhone, the small grey time pill that opens a
 *   picker. On Android, a grey pill that opens Android's clock.
 */
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import type { ReminderTime } from '@/data/settings';
import { formatReminderTime } from '@/logic/reminders';
import { rounded } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

type Props = {
  value: ReminderTime;
  onChange: (time: ReminderTime) => void;
  variant: 'wheel' | 'pill';
};

export function TimeField({ value, onChange, variant }: Props) {
  const date = new Date();
  date.setHours(value.hour, value.minute, 0, 0);

  const handle = (_event: unknown, picked: Date) =>
    onChange({ hour: picked.getHours(), minute: picked.getMinutes() });

  if (Platform.OS === 'android') {
    const open = () =>
      DateTimePickerAndroid.open({ value: date, mode: 'time', onValueChange: handle });
    return (
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Reminder time, ${formatReminderTime(value)}`}
        style={({ pressed }) => [variant === 'pill' && styles.pill, pressed && { opacity: 0.6 }]}>
        <Text style={variant === 'pill' ? styles.pillText : styles.bigTime}>
          {formatReminderTime(value)}
        </Text>
      </Pressable>
    );
  }

  return (
    <DateTimePicker
      value={date}
      mode="time"
      display={variant === 'wheel' ? 'spinner' : 'compact'}
      // The cards are always white, even when the phone is in dark mode.
      themeVariant="light"
      onValueChange={handle}
      style={variant === 'wheel' ? styles.wheel : undefined}
    />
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
  pill: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: { ...rounded('medium'), fontSize: 15, color: brand.ink },
});
