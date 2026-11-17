/**
 * An on/off switch.
 *
 * iPhone version: Apple's own SwiftUI switch. React Native's built-in
 * Switch is sized for the old iOS switch, so on iOS 26 the new, wider one
 * is drawn out of place (too high, touching the card's edge). The SwiftUI
 * one sizes itself correctly. Android and the web use toggle.tsx.
 */
import { Host, Toggle as SwiftToggle } from '@expo/ui/swift-ui';
import { accessibilityLabel, labelsHidden, tint } from '@expo/ui/swift-ui/modifiers';

/** Apple's green for "on". */
const ON_COLOR = '#34C759';

type Props = { value: boolean; onChange: (on: boolean) => void; label: string };

export function Toggle({ value, onChange, label }: Props) {
  return (
    <Host matchContents alignment="trailing">
      <SwiftToggle
        isOn={value}
        onIsOnChange={onChange}
        label={label}
        modifiers={[labelsHidden(), tint(ON_COLOR), accessibilityLabel(label)]}
      />
    </Host>
  );
}
