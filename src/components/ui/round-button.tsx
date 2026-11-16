/**
 * The small round icon button from the Figma Notes screen (the layout
 * switch): an almost-white circle with a soft edge. Also used for the
 * settings gear on Practice.
 */
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

export const ROUND_BUTTON_SIZE = 36;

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
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    boxShadow:
      '0px 1px 4px rgba(0, 0, 0, 0.06), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.05), inset 0px -1px 0px rgba(0, 0, 0, 0.04)',
  },
  pressed: { transform: [{ scale: 0.94 }], opacity: 0.85 },
});
