/**
 * The welcome intro, shown only the first time Margin is opened
 * (Figma: "intro page", frames 406:4235 and 596:7662).
 *
 * - The founder's note sits in a white card under the title, with the
 *   button right below it. The card is as tall as the note; on smaller
 *   phones, where the note doesn't fit, the card fills the space and the
 *   note scrolls inside it.
 * - The page arrives gently: it fades in and drifts up a few points on a
 *   calm spring as the launch screen fades away.
 * - Reading animation: the note starts all grey, then turns dark from the
 *   first word on, at reading pace (see reading-reveal). As it turns dark,
 *   the note glides up inside the card, so the dark edge stays a little
 *   below the middle, where the eyes are. At the end it settles on the
 *   last lines and the founder's signature.
 * - If they scroll the note themselves, it stops gliding on its own.
 * - "Get started" is always there at the bottom and can be tapped any time.
 */
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  interpolateColor,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';
import { Card } from '@/components/ui/card';
import { PillButton } from '@/components/ui/pill-button';
import { introButton, introSignature, introText, introTitle } from '@/content/intro';
import { useIntroGate } from '@/logic/intro-gate';
import { darkness, type Word } from '@/logic/reading-reveal';
import { useReadingReveal } from '@/logic/use-reading-reveal';
import { handwriting, rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

/** Sizes from the Figma design. */
const ICON_SIZE = 49;
const CARD_WIDTH_IN_FIGMA = 333;
const FIGMA_WIDTH = 375;
const CARD_SIDE_MARGIN = (FIGMA_WIDTH - CARD_WIDTH_IN_FIGMA) / 2; // 21
const BODY_SIZE = 14;
const LINE_HEIGHT = BODY_SIZE * 1.7;
const SQUIGGLE = { width: 9.76, height: 2.89 };
/** The soft fade where the note slides under the card's top and bottom edges. */
const EDGE_FADE = 20;

/**
 * Where the dark edge is kept while the note glides: a little under
 * halfway down the card, so the card starts moving up sooner.
 */
const READING_LINE = 0.45;
/** How the note glides up: smooth, no bounce. */
const GLIDE = { duration: 1100, dampingRatio: 1 } as const;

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
  const { scrollRef, onUserScroll, onViewLayout, onTextLayout, onParagraphLayout, onWordLayout } =
    useFollowReading(read, words.length);
  const fullText = words.map((w) => w.text).join('');
  const paragraphs = groupParagraphs(words);
  const spaceWidth = useSpaceWidth();
  const entrance = useEntrance();

  return (
    <PaperBackground>
      {/* The paper is always light, so the clock and battery stay dark. */}
      <StatusBar style="dark" />
      {/* The paper turns white towards the bottom, behind the button. */}
      <View style={styles.bottomGlow} pointerEvents="none" />
      <Animated.View
        style={[
          styles.page,
          // In Safari (before Add to Home Screen) there's no top inset, so keep a little room.
          {
            paddingTop: Math.max(insets.top, 24) + 8,
            paddingBottom: Math.max(insets.bottom, 16) + 7,
          },
          entrance,
        ]}>
        <View style={styles.header}>
          <NotebookIcon size={ICON_SIZE} />
          <Text style={styles.title} accessibilityRole="header">
            {introTitle}
          </Text>
        </View>

        <Card style={styles.card}>
          <View style={styles.cardInside}>
            <Animated.ScrollView
              ref={scrollRef}
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              onLayout={onViewLayout}
              onScrollBeginDrag={onUserScroll}>
              {/* One word per piece, so each can change colour on its own.
                  Screen readers still read it as one note. */}
              <View
                style={styles.paragraphs}
                onLayout={onTextLayout}
                accessible
                accessibilityLabel={fullText}>
                {spaceWidth.meter}
                {paragraphs.map((paragraph, p) => (
                  <View
                    key={p}
                    style={[styles.words, { columnGap: spaceWidth.width }]}
                    onLayout={(e) => onParagraphLayout(p, e)}>
                    {paragraph.map(({ word, index }) => (
                      <ReadingWord
                        key={index}
                        word={word}
                        index={index}
                        progress={progress}
                        onLayout={(e) => onWordLayout(index, word.paragraph, e)}
                      />
                    ))}
                  </View>
                ))}
              </View>

              <View style={styles.signatureRow}>
                <Squiggle />
                <Text style={[styles.signature, handwriting(16)]}>{introSignature}</Text>
                <Squiggle />
              </View>
            </Animated.ScrollView>
            <View style={[styles.edgeFade, styles.topFade]} pointerEvents="none" />
            <View style={[styles.edgeFade, styles.bottomFade]} pointerEvents="none" />
          </View>
        </Card>

        <View style={styles.footer}>
          <PillButton label={introButton} onPress={finishIntro} />
        </View>
      </Animated.View>
    </PaperBackground>
  );
}

/** The words, grouped by paragraph, each keeping its place in the note. */
function groupParagraphs(words: Word[]) {
  const paragraphs: { word: Word; index: number }[][] = [];
  words.forEach((word, index) => {
    (paragraphs[word.paragraph] ??= []).push({ word, index });
  });
  return paragraphs;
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
 * Glides the note up inside the card as it turns dark, keeping the dark
 * edge at the reading line. Only ever moves forward, and stops for good
 * once they scroll the note themselves.
 */
function useFollowReading(read: number, wordCount: number) {
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const offset = useSharedValue(0);
  const userScrolled = useRef(false);
  const target = useRef(0);
  const viewHeight = useRef(0);
  const textTop = useRef(0);
  const paragraphTops = useRef<number[]>([]);
  const wordBottoms = useRef<{ paragraph: number; bottom: number }[]>([]);
  const reduceMotion = useReducedMotion();

  // Moves the note whenever `offset` changes (on the UI thread, smoothly).
  useAnimatedReaction(
    () => offset.value,
    (y, previous) => {
      if (previous !== null && y !== previous) scrollTo(scrollRef, 0, y, false);
    },
  );

  function glideTo(y: number) {
    if (y <= target.current + 1) return; // only forward
    target.current = y;
    offset.set(reduceMotion ? y : withSpring(y, GLIDE));
  }

  useEffect(() => {
    if (userScrolled.current || viewHeight.current === 0) return;
    // All read: settle on the end, with the signature in view.
    if (read >= wordCount) {
      cancelAnimation(offset);
      scrollRef.current?.scrollToEnd({ animated: true });
      return;
    }
    const word = wordBottoms.current[read];
    if (!word) return;
    const edge = textTop.current + (paragraphTops.current[word.paragraph] ?? 0) + word.bottom;
    glideTo(edge - viewHeight.current * READING_LINE);
    // glideTo only reads refs and the motion setting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [read, wordCount]);

  return {
    scrollRef,
    onUserScroll: () => {
      userScrolled.current = true;
      cancelAnimation(offset);
    },
    onViewLayout: (e: LayoutChangeEvent) => {
      viewHeight.current = e.nativeEvent.layout.height;
    },
    onTextLayout: (e: LayoutChangeEvent) => {
      textTop.current = e.nativeEvent.layout.y;
    },
    onParagraphLayout: (paragraph: number, e: LayoutChangeEvent) => {
      paragraphTops.current[paragraph] = e.nativeEvent.layout.y;
    },
    onWordLayout: (index: number, paragraph: number, e: LayoutChangeEvent) => {
      const { y, height } = e.nativeEvent.layout;
      wordBottoms.current[index] = { paragraph, bottom: y + height };
    },
  };
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bottomGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 141,
    backgroundImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #FFFFFF 65%)',
  },
  header: { alignItems: 'center', gap: 16 },
  title: {
    ...rounded('semibold'),
    fontSize: 24,
    lineHeight: 29.65,
    letterSpacing: 0.33,
    color: brand.ink,
    textAlign: 'center',
  },
  // As tall as the note, but never taller than the space above the button.
  card: { flexShrink: 1, padding: 0, marginTop: 24, marginHorizontal: CARD_SIDE_MARGIN },
  cardInside: { flexShrink: 1, borderRadius: layout.cardRadius, overflow: 'hidden' },
  scroll: { flexGrow: 0 },
  scrollContent: { padding: layout.cardPadding, paddingBottom: EDGE_FADE, gap: 20 },
  // A blank line between paragraphs.
  paragraphs: { gap: LINE_HEIGHT },
  words: { flexDirection: 'row', flexWrap: 'wrap' },
  meter: { position: 'absolute', opacity: 0, alignItems: 'flex-start' },
  body: {
    ...rounded('regular'),
    fontSize: BODY_SIZE,
    lineHeight: LINE_HEIGHT,
    letterSpacing: 0.42,
  },
  signatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3.49,
  },
  signature: { lineHeight: 25.6, color: brand.ink },
  edgeFade: { position: 'absolute', left: 0, right: 0, height: EDGE_FADE },
  topFade: {
    top: 0,
    backgroundImage: `linear-gradient(180deg, ${brand.card} 0%, rgba(255, 255, 255, 0) 100%)`,
  },
  bottomFade: {
    bottom: 0,
    backgroundImage: `linear-gradient(0deg, ${brand.card} 0%, rgba(255, 255, 255, 0) 100%)`,
  },
  footer: { alignItems: 'center', marginTop: 25 },
});
