/**
 * Buttons. Always with a label (an icon alone isn't clear enough),
 * optionally with an icon.
 * - PillButton: the main dark pill from the Figma designs.
 * - SecondaryButton: the same pill in white, for a second choice that
 *   still deserves a real button (like "Retake photo").
 * - TextButton: quiet text only.
 */
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

type Props = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  disabled?: boolean;
};

export function PillButton(props: Props) {
  return <Pill {...props} secondary={false} />;
}

/** The white pill: same size and shape as the main button, dark text. */
export function SecondaryButton(props: Props) {
  return <Pill {...props} secondary />;
}

function Pill({ label, onPress, icon, disabled, secondary }: Props & { secondary: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        secondary ? styles.secondary : styles.primary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon}
      <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

/** A quiet text-only button, for second choices like "Retake". */
export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={12}
      style={({ pressed }) => [styles.textButton, pressed && { opacity: 0.5 }]}>
      <Text style={styles.textLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: layout.buttonMinWidth,
    height: layout.buttonHeight,
    paddingHorizontal: 28,
    borderRadius: 87,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 10,
  },
  primary: {
    backgroundImage: `linear-gradient(180deg, ${brand.buttonTop} 0%, ${brand.buttonBottom} 100%)`,
    boxShadow:
      '0px 1.74px 3.49px rgba(0, 0, 0, 0.07), 0px 0px 0px 0.61px rgba(0, 0, 0, 0.04), inset 0px -0.87px 0px rgba(0, 0, 0, 0.1)',
  },
  // Same white and soft shadow as the round icon buttons.
  secondary: {
    backgroundColor: brand.card,
    boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.07), 0px 0px 0px 0.6px rgba(0, 0, 0, 0.04)',
  },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  disabled: { opacity: 0.5 },
  label: {
    ...rounded('bold'),
    fontSize: 13.95,
    letterSpacing: 0.87,
    textTransform: 'uppercase',
    color: brand.onButton,
  },
  secondaryLabel: { color: brand.ink },
  textButton: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  textLabel: { ...rounded('semibold'), fontSize: 15, color: brand.ink },
});
