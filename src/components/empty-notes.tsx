/**
 * Notes before the first note is saved: a blank page from Margin's blue
 * notebook, a line telling them how to get their first note, and a button
 * to today's question.
 *
 * The illustration uses the app icon's own pieces (the light blue page and
 * the ruled lines), so it feels like part of the same notebook. When the
 * screen opens, the pages settle and the lines appear one by one, like on
 * the launch screen. With Reduce Motion on, it's simply there.
 */
import { router } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { PillButton } from '@/components/ui/pill-button';
import { BodyText, Eyebrow } from '@/components/ui/text';
import { layout } from '@/theme/tokens';

const PAGE = { width: 92, height: 114, radius: 12 };
const LINE_COUNT = 5;
const LINE_TOP = 30;
const LINE_GAP = 15;
const SETTLE = { duration: 600, dampingRatio: 1 } as const;

export function EmptyNotes() {
  const insets = useSafeAreaInsets();
  return (
    <PaperBackground>
      <View
        style={[styles.screen, { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 16 }]}>
        <Eyebrow style={styles.center}>Notes</Eyebrow>
        <View style={styles.spacer} />
        <View style={styles.group}>
          <BlankPage />
          <BodyText style={[styles.center, styles.text]}>
            Your notes will live here. Answer today’s question to write your first one.
          </BodyText>
          <PillButton label="Today’s question" onPress={() => router.navigate('/')} />
        </View>
        <View style={styles.spacerBelow} />
      </View>
    </PaperBackground>
  );
}

/** The illustration: a light blue page behind a blank ruled page. */
function BlankPage() {
  return (
    <View style={styles.art} accessible accessibilityLabel="A blank notebook page">
      <Settling at={0} from={10} style={[styles.page, styles.backPage]} />
      <Settling at={120} from={14} style={[styles.page, styles.frontPage]}>
        {Array.from({ length: LINE_COUNT }, (_, i) => (
          <Settling
            key={i}
            at={380 + i * 80}
            fromX={-5}
            style={[styles.line, { top: LINE_TOP + i * LINE_GAP }]}
          />
        ))}
      </Settling>
    </View>
  );
}

/** A piece that fades and slides into place at its time. */
function Settling({
  at,
  from = 0,
  fromX = 0,
  style,
  children,
}: {
  at: number;
  from?: number;
  fromX?: number;
  style: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (!reduceMotion) shown.set(withDelay(at, withSpring(1, SETTLE)));
  }, [reduceMotion, at, shown]);
  const moving = useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value * 1.4),
    transform: [
      { translateX: (1 - shown.value) * fromX },
      { translateY: (1 - shown.value) * from },
    ],
  }));
  // The piece keeps its own tilt inside; the wrapper does the moving.
  return (
    <Animated.View style={[styles.fill, moving]}>
      <View style={style}>{children}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: layout.screenMargin },
  spacer: { flex: 1 },
  spacerBelow: { flex: 1.3 },
  group: { alignItems: 'center', gap: 24 },
  center: { textAlign: 'center' },
  text: { maxWidth: 260 },
  fill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  art: { width: 140, height: 132, alignItems: 'center', justifyContent: 'center' },
  page: {
    position: 'absolute',
    width: PAGE.width,
    height: PAGE.height,
    borderRadius: PAGE.radius,
  },
  // The same light blue page and tilt as in the app icon.
  backPage: {
    backgroundColor: '#6BB1FE',
    transform: [{ rotate: '-7.56deg' }, { translateX: -10 }],
  },
  frontPage: {
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '4deg' }, { translateX: 8 }, { translateY: 4 }],
    boxShadow: '0px 1px 8px rgba(2, 62, 128, 0.10), 0px 0px 0px 0.6px rgba(2, 62, 128, 0.08)',
  },
  // The icon's ruled lines, in a pale version of the same blue.
  line: {
    position: 'absolute',
    left: 14,
    right: 14,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: 'rgba(0, 122, 255, 0.22)',
  },
});
