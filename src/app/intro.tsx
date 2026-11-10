/**
 * The welcome intro, shown only the first time Margin is opened.
 * Each paragraph is revealed as it scrolls into view; Day 1 is revealed
 * last and leads to Practice with the first prompt.
 *
 * TEMPORARY plain screen: the reveal here is a simple fade. The real look
 * and motion will follow the Figma design. Behaviour that stays:
 * - lines are revealed as they scroll into view, and stay revealed;
 * - with "Reduce Motion" on, everything is simply shown, no animation;
 * - extra space at the top and bottom so there's always something to
 *   scroll, even on tall phones.
 */
import { Button, StyleSheet, useWindowDimensions, View, type ViewProps } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PlainText, PlainTitle } from '@/components/plain-screen';
import {
  introButton,
  introParagraphs,
  introScrollHint,
  introSignature,
  introTitle,
} from '@/content/intro';
import { useIntroGate } from '@/logic/intro-gate';
import { space, useColors } from '@/theme/tokens';

/** Where on screen a line starts appearing, and where it's fully shown (0 = top, 1 = bottom). */
const REVEAL_START = 0.9;
const REVEAL_END = 0.6;

export default function IntroScreen() {
  const colors = useColors();
  const { height } = useWindowDimensions();
  const { finishIntro } = useIntroGate();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[styles.content, { paddingBottom: height * 0.45 }]}>
        {/* The opening fills most of the screen, so the rest starts below
            and gets revealed as they scroll. */}
        <View style={[styles.opening, { minHeight: height * 0.75 }]}>
          <PlainTitle>{introTitle}</PlainTitle>
          <PlainText>{introScrollHint} ↓</PlainText>
        </View>

        {introParagraphs.map((paragraph) => (
          <Reveal key={paragraph} scrollY={scrollY} screenHeight={height}>
            <PlainText>{paragraph}</PlainText>
          </Reveal>
        ))}

        <Reveal scrollY={scrollY} screenHeight={height}>
          <PlainText>{introSignature}</PlainText>
        </Reveal>

        <Reveal scrollY={scrollY} screenHeight={height}>
          <Button title={introButton} onPress={finishIntro} />
        </Reveal>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

type RevealProps = ViewProps & {
  scrollY: SharedValue<number>;
  screenHeight: number;
};

/** Fades its content in as it scrolls into view. Stays revealed after. */
function Reveal({ scrollY, screenHeight, children }: RevealProps) {
  const reduceMotion = useReducedMotion();
  const top = useSharedValue(Number.MAX_SAFE_INTEGER); // hidden until measured
  const shown = useSharedValue(0); // highest reveal reached so far

  // As they scroll, work out how far into view this line is, and keep
  // the highest value reached so it never fades back out.
  useAnimatedReaction(
    () =>
      interpolate(
        top.value - scrollY.value,
        [screenHeight * REVEAL_START, screenHeight * REVEAL_END],
        [0, 1],
        Extrapolation.CLAMP,
      ),
    (progress) => {
      if (progress > shown.value) shown.value = progress;
    },
  );

  const style = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : shown.value,
  }));

  return (
    <Animated.View
      style={style}
      onLayout={(event) => {
        top.value = event.nativeEvent.layout.y;
      }}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: space.screen, gap: space.screen * 2 },
  opening: { justifyContent: 'center', gap: space.gap },
});
