/**
 * The welcome intro, shown only the first time Margin is opened
 * (Figma: "intro page").
 *
 * - The founder's note sits in a white card on the paper background.
 * - The page arrives gently: it fades in and drifts up a few points on a
 *   calm spring as the launch screen fades away.
 * - Reading animation: the note starts all grey, then turns dark from the
 *   first word on, gliding forward on a spring at reading pace (see
 *   reading-reveal).
 * - On small phones the card scrolls, and follows the dark part down,
 *   unless they've scrolled it themselves.
 * - "Get started" is always there at the bottom and can be tapped any time.
 */
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';
import { introButton, introSignature, introText, introTitle } from '@/content/intro';
import { useIntroGate } from '@/logic/intro-gate';
import { darkness, type Word } from '@/logic/reading-reveal';
import { useReadingReveal } from '@/logic/use-reading-reveal';
import { handwriting, rounded } from '@/theme/fonts';
import { brand } from '@/theme/tokens';

/** Sizes from the Figma design. */
const ICON_SIZE = 49;
const CARD_PADDING = 16;
const BODY_SIZE = 14;
const SQUIGGLE = { width: 9.76, height: 2.89 };

/**
 * How the page arrives as the launch screen fades: it drifts up a few
 * points and settles on a calm spring (no bounce), while fading in.
 */
const ENTRANCE_RISE = 8;
const ENTRANCE_SPRING = { duration: 1000, dampingRatio: 1 } as const;

export default function IntroScreen() {
  const insets = useSafeAreaInsets();
  const { finishIntro } = useIntroGate();
  const { words, progress, read } = useReadingReveal(introText);
  const { scrollRef, scrollProps, onCardLayout, onWordLayout } = useFollowReading(read);
  const fullText = words.map((w) => w.text).join('');
  const spaceWidth = useSpaceWidth();
  const entrance = useEntrance();

  return (
    <PaperBackground>
      {/* The paper is always light, so the clock and battery stay dark. */}
      <StatusBar style="dark" />
      {/* Laid out like the Figma frame. Phones taller than the design share
          the extra space evenly: above the icon, between the card and the
          button, and below the button. If the card doesn't fit (small
          phones), it scrolls and the button stays at the bottom. */}
      <Animated.View
        style={[
          styles.group,
          { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) + 7 },
          entrance,
        ]}>
        <View style={styles.spacer} />
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          {...scrollProps}>
          <View style={styles.header}>
            <NotebookIcon size={ICON_SIZE} />
            <Text style={styles.title} accessibilityRole="header">
              {introTitle}
            </Text>
          </View>

          <View style={styles.card} onLayout={onCardLayout}>
            {/* One word per piece, so each can fade on its own. Screen
                readers still read it as one paragraph. */}
            <View
              style={[styles.words, { columnGap: spaceWidth.width }]}
              accessible
              accessibilityLabel={fullText}>
              {spaceWidth.meter}
              {words.map((word, i) => (
                <ReadingWord
                  key={i}
                  word={word}
                  index={i}
                  progress={progress}
                  onLayout={(e) => onWordLayout(i, e)}
                />
              ))}
            </View>

            <View style={styles.signatureRow}>
              <Squiggle />
              <Text style={[styles.signature, handwriting(16)]}>{introSignature}</Text>
              <Squiggle />
            </View>
          </View>
        </ScrollView>

        <View style={[styles.spacer, styles.cardToButton]} />
        <View style={styles.footer}>
          <Pressable
            onPress={finishIntro}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
            <Text style={styles.buttonLabel}>{introButton}</Text>
          </Pressable>
        </View>
        <View style={styles.spacer} />
      </Animated.View>
    </PaperBackground>
  );
}

/** The page's gentle arrival. With Reduce Motion on, it only fades in. */
function useEntrance() {
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(0);
  useEffect(() => {
    shown.value = withSpring(1, ENTRANCE_SPRING);
  }, [shown]);
  return useAnimatedStyle(() => ({
    opacity: interpolate(shown.value, [0, 0.7], [0, 1], 'clamp'),
    transform: [{ translateY: reduceMotion ? 0 : (1 - shown.value) * ENTRANCE_RISE }],
  }));
}

/**
 * The width of one space in the note's font, measured on the phone.
 *
 * Each word is its own piece of text (so it can fade on its own), and
 * iPhone doesn't count a space at the end of a piece of text. So the
 * words are drawn without their spaces, and this exact space width is
 * put between them instead, to match normal text.
 */
function useSpaceWidth() {
  const [withSpace, setWithSpace] = useState<number | null>(null);
  const [without, setWithout] = useState<number | null>(null);
  const measured = withSpace !== null && without !== null ? withSpace - without : null;
  const meter = measured === null && (
    <View style={styles.meter} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Text style={styles.body} onLayout={(e) => setWithSpace(e.nativeEvent.layout.width)}>
        {'x x'}
      </Text>
      <Text style={styles.body} onLayout={(e) => setWithout(e.nativeEvent.layout.width)}>
        {'xx'}
      </Text>
    </View>
  );
  // Until it's measured (a split second), a typical space width.
  return { width: measured ?? BODY_SIZE * 0.27, meter };
}

/** One word of the note, fading from grey to dark as the edge reaches it. */
function ReadingWord({
  word,
  index,
  progress,
  onLayout,
}: {
  word: Word;
  index: number;
  progress: SharedValue<number>;
  onLayout: (e: LayoutChangeEvent) => void;
}) {
  const color = useAnimatedStyle(() => ({
    color: word.accent
      ? brand.accent
      : interpolateColor(darkness(index, progress.value), [0, 1], [brand.inkSoft, brand.ink]),
  }));
  return (
    <Animated.Text style={[styles.body, color]} onLayout={onLayout}>
      {word.text.trimEnd()}
    </Animated.Text>
  );
}

function Squiggle() {
  return <Image source={require('@/assets/images/signature-squiggle.svg')} style={SQUIGGLE} />;
}

/**
 * Keeps the dark part of the text in view on small phones: when it
 * reaches the bottom of the visible area, the card scrolls up gently.
 * Stops following as soon as they scroll themselves.
 */
function useFollowReading(read: number) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const userScrolled = useRef(false);
  const scrollY = useRef(0);
  const viewHeight = useRef(0);
  const textTop = useRef(0);
  const wordBottoms = useRef<number[]>([]);

  useEffect(() => {
    const wordBottom = wordBottoms.current[read];
    if (userScrolled.current || wordBottom === undefined) return;
    const lineBottom = textTop.current + wordBottom;
    const visibleBottom = scrollY.current + viewHeight.current;
    if (lineBottom > visibleBottom - 24) {
      scrollRef.current?.scrollTo({ y: lineBottom - viewHeight.current * 0.6, animated: true });
    }
  }, [read]);

  return {
    scrollRef,
    scrollProps: {
      scrollEventThrottle: 16,
      onScroll: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
        scrollY.current = e.nativeEvent.contentOffset.y;
      },
      onScrollBeginDrag: () => {
        userScrolled.current = true;
      },
      onLayout: (e: LayoutChangeEvent) => {
        viewHeight.current = e.nativeEvent.layout.height;
      },
    },
    onCardLayout: (e: LayoutChangeEvent) => {
      textTop.current = e.nativeEvent.layout.y + CARD_PADDING;
    },
    onWordLayout: (index: number, e: LayoutChangeEvent) => {
      const { y, height } = e.nativeEvent.layout;
      wordBottoms.current[index] = y + height;
    },
  };
}

const styles = StyleSheet.create({
  group: { flex: 1 },
  spacer: { flexGrow: 1 },
  cardToButton: { minHeight: 20 },
  // Only as tall as the content, but shrinks to fit if the screen is short.
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: 21, gap: 24 },
  header: { alignItems: 'center', gap: 16 },
  title: {
    ...rounded('semibold'),
    fontSize: 24,
    lineHeight: 29.65,
    letterSpacing: 0.33,
    color: brand.ink,
    textAlign: 'center',
  },
  card: {
    backgroundColor: brand.card,
    borderRadius: 20.93,
    padding: CARD_PADDING,
    gap: 20,
    boxShadow: '0px 0px 0px 0.61px rgba(0, 0, 0, 0.04)',
  },
  words: { flexDirection: 'row', flexWrap: 'wrap' },
  meter: { position: 'absolute', opacity: 0, alignItems: 'flex-start' },
  body: { ...rounded('medium'), fontSize: BODY_SIZE, lineHeight: 23.8 },
  signatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3.49,
  },
  signature: { lineHeight: 25.6, color: brand.ink },
  footer: { alignItems: 'center' },
  button: {
    width: 193,
    height: 54,
    borderRadius: 87,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundImage: `linear-gradient(180deg, ${brand.buttonTop} 0%, ${brand.buttonBottom} 100%)`,
    boxShadow:
      '0px 1.74px 3.49px rgba(0, 0, 0, 0.07), 0px 0px 0px 0.61px rgba(0, 0, 0, 0.04), inset 0px -0.87px 0px rgba(0, 0, 0, 0.1)',
  },
  buttonPressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  buttonLabel: {
    ...rounded('bold'),
    fontSize: 13.95,
    letterSpacing: 0.87,
    textTransform: 'uppercase',
    color: brand.onButton,
  },
});
