/**
 * The round icon button (the layout switch on Notes, the settings gear on
 * Practice): a white circle with a soft shadow. 44 points, the size Apple
 * recommends for anything you tap, so it's easy to hit and easy to see.
 */
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { CloseIcon } from '@/components/ui/icons';

export const ROUND_BUTTON_SIZE = 44;

export function RoundButton({
  icon,
  onPress,
  label,
}: {
  icon: ReactNode;
  onPress: () => void;
  /** What it does, for screen readers (e.g. "Settings"). */
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: ROUND_BUTTON_SIZE,
    height: ROUND_BUTTON_SIZE,
    borderRadius: ROUND_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.07), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.04)',
  },
  pressed: { transform: [{ scale: 0.94 }], opacity: 0.85 },
});

/** The X, in the same round frame as every other top button. */
export function CloseButton({ onPress, label = 'Close' }: { onPress: () => void; label?: string }) {
  return <RoundButton icon={<CloseIcon />} onPress={onPress} label={label} />;
}
