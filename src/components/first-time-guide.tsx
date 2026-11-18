/**
 * The first-time guide: right after the intro, a short tour of where
 * things are. Shown once, then never again.
 *
 * 1. The Notes tab: where their notes are kept.
 * 2. On Notes, the switch between one note at a time and all of them
 *    (the guide takes them to Notes to show it).
 * 3. Back on Practice, the settings gear: where they set a daily reminder.
 *
 * It lives in the tabs layout, so it stays open while it moves between
 * the two tabs.
 *
 * The screen dims, and a soft round window lights up the one thing being
 * shown, with a white card beside it (the same card as everywhere else),
 * a small pointer towards it, and "Next" / "Got it". The window glides
 * from one place to the next. Tapping anywhere also moves on.
 */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated';

import { BodyText } from '@/components/ui/text';
import { getActiveSession } from '@/data/active-session';
import { hasSeenGuide, markGuideSeen } from '@/data/settings';
import {
  measureGuideTargets,
  useGuideRects,
  type GuideTarget,
  type Rect,
} from '@/logic/guide-targets';
import { rounded } from '@/theme/fonts';
import { brand, layout } from '@/theme/tokens';

/**
 * WHILE DEVELOPING ONLY: show the guides every time, so it's easy to keep
 * checking. No effect in the real app.
 */
const DEV_ALWAYS_SHOW_GUIDE = false;

/**
 * - `screen`: the tab the step is shown on.
 * - `padding`: room between the lit-up thing and the edge of its window.
 */
type Step = {
  screen: '/' | '/notes';
  target: GuideTarget;
  padding: number;
  title: string;
  body: string;
};

const STEPS: Step[] = [
  {
    screen: '/',
    target: 'notes',
    padding: 4, // exactly the tab bar's height
    title: 'Your notes',
    body: 'Every page you photograph is kept here, on your phone. Only you can see them.',
  },
  {
    screen: '/notes',
    target: 'layout',
    padding: 6,
    title: 'Two ways to look back',
    body: 'Tap here to switch between one note at a time and all your notes at once.',
  },
  {
    screen: '/',
    target: 'settings',
    padding: 6,
    title: 'A daily reminder',
    body: 'Pick a time here, and Margin will remind you when it’s time to think.',
  },
];

/** How long a switch of tab takes to settle before measuring. */
const SETTLE = 350;

/** The dim area is drawn as one huge border around the window. */
const DIM_EDGE = 2000;
const POINTER = 14;
const GAP = 10;
const CARD_MAX_WIDTH = 340;
const MOVE = { duration: 350 };

/**
 * Shows the guide once, on Practice, the first time the tabs open (not
 * in the middle of a session).
 */
export function FirstTimeGuide() {
  const db = useSQLiteContext();
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    // Wait for the screen to settle after the intro, then measure.
    const timer = setTimeout(async () => {
      const seen = await hasSeenGuide(db);
      if (cancelled || (seen && !(__DEV__ && DEV_ALWAYS_SHOW_GUIDE))) return;
      if (await getActiveSession(db)) return;
      measureGuideTargets();
      setStep(0);
    }, 700);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [db]);

  if (step === null) return null;

  function next() {
    if (step === null) return;
    if (step < STEPS.length - 1) {
      const to = step + 1;
      // Take them to the tab this step is on, then light it up there.
      if (STEPS[to].screen !== STEPS[step].screen) router.navigate(STEPS[to].screen);
      setStep(to);
      setTimeout(measureGuideTargets, SETTLE);
    } else {
      setStep(null);
      markGuideSeen(db).catch(() => {});
    }
  }

  return (
    <Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={next}>
      <GuideStep steps={STEPS} step={step} onNext={next} />
    </Modal>
  );
}

function GuideStep({ steps, step, onNext }: { steps: Step[]; step: number; onNext: () => void }) {
  const rects = useGuideRects();
  const screen = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const { target, padding, title, body } = steps[step];
  const rect = rects[target];
  const last = step === steps.length - 1;

  const hole = rect ? windowAround(rect, padding) : null;
  const dim = useAnimatedStyle(() => {
    if (!hole) return { opacity: 0 };
    const to = (value: number) => (reduceMotion ? value : withTiming(value, MOVE));
    return {
      opacity: 1,
      left: to(hole.x - DIM_EDGE),
      top: to(hole.y - DIM_EDGE),
      width: to(hole.width + DIM_EDGE * 2),
      height: to(hole.height + DIM_EDGE * 2),
      borderRadius: to(hole.radius + DIM_EDGE),
    };
  });

  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={onNext}
      accessibilityRole="button"
      accessibilityLabel={last ? 'Got it' : 'Next'}>
      {/* If the spot can't be found, just dim everything. */}
      {!hole && <View style={[StyleSheet.absoluteFill, { backgroundColor: brand.scrim }]} />}
      <Animated.View style={[styles.dim, dim]} pointerEvents="none" />

      {hole && (
        <Animated.View
          key={step}
          entering={FadeIn.duration(250).delay(reduceMotion ? 0 : 150)}
          style={[styles.cardWrap, cardPlace(hole, screen)]}
          pointerEvents="box-none">
          <View style={[styles.pointer, pointerPlace(hole, screen)]} />
          <View style={styles.card} accessible accessibilityLabel={`${title}. ${body}`}>
            <Text style={styles.title}>{title}</Text>
            <BodyText>{body}</BodyText>
            <View style={styles.footer}>
              {/* "1 of 2", only when there's more than one. */}
              <Text style={styles.count}>
                {steps.length > 1 ? `${step + 1} of ${steps.length}` : ''}
              </Text>
              <Pressable
                onPress={onNext}
                accessibilityRole="button"
                hitSlop={8}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
                <Text style={styles.buttonLabel}>{last ? 'Got it' : 'Next'}</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      )}
    </Pressable>
  );
}

type Hole = Rect & { radius: number };

/** A rounded window a little bigger than the thing it lights up. */
function windowAround(rect: Rect, padding: number): Hole {
  const width = rect.width + padding * 2;
  const height = rect.height + padding * 2;
  return {
    x: rect.x - padding,
    y: rect.y - padding,
    width,
    height,
    radius: Math.min(width, height) / 2,
  };
}

/** Is the window in the bottom half? Then the card goes above it. */
function isLow(hole: Hole, screen: { height: number }) {
  return hole.y + hole.height / 2 > screen.height / 2;
}

function cardWidth(screen: { width: number }) {
  return Math.min(screen.width - layout.screenMargin * 2, CARD_MAX_WIDTH);
}

/** Where the card goes: above or below the window, kept on screen. */
function cardPlace(hole: Hole, screen: { width: number; height: number }): ViewStyle {
  const width = cardWidth(screen);
  const centre = hole.x + hole.width / 2;
  const left = Math.min(
    Math.max(centre - width / 2, layout.screenMargin),
    screen.width - layout.screenMargin - width,
  );
  return isLow(hole, screen)
    ? { width, left, bottom: screen.height - hole.y + GAP + POINTER / 2 }
    : { width, left, top: hole.y + hole.height + GAP + POINTER / 2 };
}

/** The little pointer on the card's edge, lined up with the window. */
function pointerPlace(hole: Hole, screen: { width: number; height: number }): ViewStyle {
  const width = cardWidth(screen);
  const { left = 0 } = cardPlace(hole, screen) as { left?: number };
  const x = Math.min(
    Math.max(hole.x + hole.width / 2 - left - POINTER / 2, layout.cardRadius),
    width - layout.cardRadius - POINTER,
  );
  return isLow(hole, screen) ? { left: x, bottom: -POINTER / 2 } : { left: x, top: -POINTER / 2 };
}

const styles = StyleSheet.create({
  dim: { position: 'absolute', borderWidth: DIM_EDGE, borderColor: brand.scrim },
  cardWrap: { position: 'absolute' },
  card: {
    backgroundColor: brand.card,
    borderRadius: layout.cardRadius,
    padding: layout.cardPadding + 4,
    gap: 6,
    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.12)',
  },
  pointer: {
    position: 'absolute',
    width: POINTER,
    height: POINTER,
    borderRadius: 3,
    backgroundColor: brand.card,
    transform: [{ rotate: '45deg' }],
  },
  title: { ...rounded('semibold'), fontSize: 17, lineHeight: 22, color: brand.ink },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  count: { ...rounded('medium'), fontSize: 13, color: brand.inkSoft },
  // A small version of the main dark button.
  button: {
    height: 36,
    paddingHorizontal: 18,
    borderRadius: 18,
    justifyContent: 'center',
    backgroundImage: `linear-gradient(180deg, ${brand.buttonTop} 0%, ${brand.buttonBottom} 100%)`,
  },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.9 },
  buttonLabel: {
    ...rounded('bold'),
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: brand.onButton,
  },
});
