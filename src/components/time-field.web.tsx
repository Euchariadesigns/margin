/**
 * Choosing a time of day, web version.
 *
 * Uses the browser's own time field. On iPhone Safari, tapping it opens
 * the iPhone's time wheel, so it feels the same as the app. It's drawn to
 * look like the app's versions (big time / small grey pill).
 *
 * Same components as time-field.tsx, so the screens don't change. On the
 * web the pill opens the wheel itself, so TimePill ignores onPress/open.
 */
import type { CSSProperties } from 'react';

import type { ReminderTime } from '@/data/settings';
import { formatReminderTime } from '@/logic/reminders';
import { brand } from '@/theme/tokens';

type Props = { value: ReminderTime; onChange: (time: ReminderTime) => void };

const pad = (n: number) => String(n).padStart(2, '0');

function TimeInput({ value, onChange, style }: Props & { style: CSSProperties }) {
  return (
    <input
      type="time"
      aria-label={`Reminder time, ${formatReminderTime(value)}`}
      value={`${pad(value.hour)}:${pad(value.minute)}`}
      onChange={(e) => {
        const [hour, minute] = e.target.value.split(':').map(Number);
        if (Number.isFinite(hour) && Number.isFinite(minute)) onChange({ hour, minute });
      }}
      style={{
        fontFamily: 'ui-rounded, Nunito_500Medium, system-ui, sans-serif',
        fontWeight: 500,
        color: brand.ink,
        border: 'none',
        outline: 'none',
        appearance: 'none',
        WebkitAppearance: 'none',
        ...style,
      }}
    />
  );
}

/** The big time chooser (Set reminder). */
export function TimeField({ value, onChange }: Props) {
  return (
    <TimeInput
      value={value}
      onChange={onChange}
      style={{
        fontSize: 40,
        textAlign: 'center',
        background: 'transparent',
        padding: '24px 0',
        width: '100%',
      }}
    />
  );
}

/** The small grey time pill (Settings). */
export function TimePill(props: Props & { onPress: () => void; open?: boolean }) {
  return (
    <TimeInput
      value={props.value}
      onChange={props.onChange}
      style={{
        fontSize: 15,
        lineHeight: '20px',
        background: brand.fill,
        borderRadius: 999,
        padding: '6px 12px',
      }}
    />
  );
}
