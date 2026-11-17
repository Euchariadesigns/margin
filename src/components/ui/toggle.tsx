/**
 * An on/off switch: React Native's own, for Android and the web.
 * (iPhone uses Apple's SwiftUI switch, in toggle.ios.tsx.)
 */
import { Switch } from 'react-native';

/** Apple's green for "on". */
const ON_COLOR = '#34C759';

type Props = { value: boolean; onChange: (on: boolean) => void; label: string };

export function Toggle({ value, onChange, label }: Props) {
  return (
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ true: ON_COLOR }}
      accessibilityLabel={label}
    />
  );
}
