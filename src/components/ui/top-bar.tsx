/**
 * The row at the top of a screen: small spaced-out capitals in the middle
 * (e.g. "CLOSE TODAY'S GAP", "NOTES"), with an optional button on each
 * side (the X, the settings gear, the layout switch).
 *
 * Sits a comfortable distance below the clock and battery.
 */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ROUND_BUTTON_SIZE } from '@/components/ui/round-button';
import { Eyebrow } from '@/components/ui/text';
import { layout } from '@/theme/tokens';

export function TopBar({
  title,
  left,
  right,
}: {
  title?: string;
  left?: ReactNode;
  right?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { marginTop: Math.max(insets.top, 12) + 12 }]}>
      {title ? (
        <View style={styles.titleWrap} pointerEvents="none">
          <Eyebrow accessibilityRole="header">{title}</Eyebrow>
        </View>
      ) : null}
      <View style={styles.side}>{left}</View>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: ROUND_BUTTON_SIZE,
    marginHorizontal: layout.screenMargin,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  side: { minWidth: ROUND_BUTTON_SIZE, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
});
