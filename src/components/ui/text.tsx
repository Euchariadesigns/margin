/** Shared text styles for the designed screens. */
import { StyleSheet, Text, type TextProps } from 'react-native';

import { rounded, serif } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

/** The day's question, in the serif. Looks the same on every screen. */
export function QuestionText(props: TextProps) {
  return <Text {...props} style={[styles.question, props.style]} />;
}

/** A big serif headline, e.g. "Now, write." */
export function Headline(props: TextProps) {
  return <Text accessibilityRole="header" {...props} style={[styles.headline, props.style]} />;
}

/** Small spaced-out capitals at the top of a screen, e.g. "CLOSE TODAY'S GAP". */
export function Eyebrow(props: TextProps) {
  return <Text {...props} style={[styles.eyebrow, props.style]} />;
}

/** Instructions and secondary text: rounded, soft grey. */
export function BodyText(props: TextProps) {
  return <Text {...props} style={[styles.body, props.style]} />;
}

const styles = StyleSheet.create({
  question: {
    ...serif('bold'),
    fontSize: 24,
    lineHeight: 34,
    letterSpacing: 0.48,
    color: brand.ink,
    textAlign: 'center',
  },
  headline: {
    ...serif('bold'),
    fontSize: 44,
    lineHeight: 52,
    letterSpacing: 0.4,
    color: brand.ink,
    textAlign: 'center',
  },
  eyebrow: {
    ...rounded('semibold'),
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: brand.inkMuted,
    textAlign: 'center',
  },
  body: {
    ...rounded('regular'),
    fontSize: 14,
    lineHeight: 23.8,
    color: brand.inkMuted,
  },
});
