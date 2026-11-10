/** The one white card used on every screen (intro note, instructions). */
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { brand, layout } from '@/theme/tokens';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: brand.card,
    borderRadius: layout.cardRadius,
    padding: layout.cardPadding,
    boxShadow: '0px 0px 0px 0.61px rgba(0, 0, 0, 0.04)',
  },
});
