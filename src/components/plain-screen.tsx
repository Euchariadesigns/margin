/**
 * TEMPORARY building blocks for plain placeholder screens.
 * They only exist so we can see and test the app's logic before the
 * Figma designs arrive. They'll be replaced by real components.
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, type TextProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { space, type, useColors } from '@/theme/tokens';

type PlainScreenProps = {
  children: ReactNode;
  /** Which screen edges need room for the notch/status bar. */
  edges?: Edge[];
};

export function PlainScreen({ children, edges = ['top'] }: PlainScreenProps) {
  const colors = useColors();
  return (
    <SafeAreaView
      edges={edges}
      style={[styles.screen, { backgroundColor: colors.background }]}>
      {children}
    </SafeAreaView>
  );
}

export function PlainTitle(props: TextProps) {
  const colors = useColors();
  return <Text {...props} style={[styles.title, { color: colors.text }, props.style]} />;
}

export function PlainText(props: TextProps) {
  const colors = useColors();
  return <Text {...props} style={[styles.body, { color: colors.text }, props.style]} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: space.screen,
    gap: space.gap,
  },
  title: {
    fontSize: type.title,
    fontWeight: '600',
  },
  body: {
    fontSize: type.body,
  },
});
