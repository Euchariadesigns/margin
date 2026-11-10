/**
 * Choosing a time of day, using the phone's own native time picker.
 * iPhone shows it inline; Android opens its standard time dialog.
 * TEMPORARY plain look; the logic stays when the designs arrive.
 */
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Button, Platform } from 'react-native';

import type { ReminderTime } from '@/data/settings';
import { formatReminderTime } from '@/logic/reminders';

type Props = {
  value: ReminderTime;
  onChange: (time: ReminderTime) => void;
};

export function TimeField({ value, onChange }: Props) {
  const date = new Date();
  date.setHours(value.hour, value.minute, 0, 0);

  const handle = (_event: unknown, picked: Date) =>
    onChange({ hour: picked.getHours(), minute: picked.getMinutes() });

  if (Platform.OS === 'android') {
    return (
      <Button
        title={formatReminderTime(value)}
        onPress={() =>
          DateTimePickerAndroid.open({ value: date, mode: 'time', onValueChange: handle })
        }
      />
    );
  }

  return <DateTimePicker value={date} mode="time" display="spinner" onValueChange={handle} />;
}
