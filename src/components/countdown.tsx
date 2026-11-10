/**
 * The thinking timer, e.g. "9:41".
 * Each digit sits in a box of the same width, so the numbers stay still
 * as they count down instead of shifting left and right.
 */
import { StyleSheet, Text, View } from 'react-native';

import { formatCountdown } from '@/logic/session-stage';
import { serif } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

const SIZE = 40;
const DIGIT_WIDTH = SIZE * 0.56;
const COLON_WIDTH = SIZE * 0.28;

export function Countdown({ remainingMs }: { remainingMs: number }) {
  const text = formatCountdown(remainingMs);
  return (
    <View style={styles.row} accessible accessibilityLabel={`${text} left`}>
      {[...text].map((char, i) => (
        <Text
          key={i}
          style={[styles.char, { width: char === ':' ? COLON_WIDTH : DIGIT_WIDTH }]}
          importantForAccessibility="no">
          {char}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center' },
  char: {
    ...serif('semibold'),
    fontSize: SIZE,
    lineHeight: SIZE * 1.2,
    color: brand.inkMuted,
    textAlign: 'center',
  },
});
