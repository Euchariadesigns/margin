/**
 * What people see the moment Margin opens (Figma: "immediately they open
 * the app"): the blue notebook builds itself, piece by piece, then
 * "Close the gap" appears under it.
 *
 * 1. The blue tile is already there: the phone's own launch screen shows
 *    just the tile on the same off-white, so the switch can't be seen.
 * 2. The light blue page slides up into place, then the white page.
 * 3. The ruled lines appear one by one, top to bottom, like being drawn.
 * 4. The finished notebook gives one soft bounce.
 * 5. "Close the gap" fades up underneath.
 *
 * Everything moves on calm springs (no wobble). With Reduce Motion on,
 * the notebook and the words simply fade in.
 */
import { Image, type ImageSource } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { PaperBackground } from '@/components/paper-background';
import { Eyebrow } from '@/components/ui/text';

/** Icon size in the Figma launch screen. */
export const LAUNCH_ICON_SIZE = 87;
/** The tile's corner radius, at this size (Figma: 18.36 on 87.209). */
const TILE_RADIUS = (18.36 / 87.209) * LAUNCH_ICON_SIZE;

/** When each piece arrives, in milliseconds after the screen appears. */
const PAGE_A_AT = 120;
const PAGE_B_AT = 260;
const FIRST_LINE_AT = 420;
const LINE_GAP = 70;
const BOUNCE_AT = 900;
const TAGLINE_AT = 1150;
/** How long the whole build takes, so the app waits for it to finish. */
export const LAUNCH_ANIMATION_MS = 1650;

const SETTLE = { duration: 550, dampingRatio: 1 } as const;

const LAYERS = {
  base: require('@/assets/images/notebook-layers/base.png'),
  pageA: require('@/assets/images/notebook-layers/page-a.png'),
  pageB: require('@/assets/images/notebook-layers/page-b.png'),
  lines: [
    require('@/assets/images/notebook-layers/line-1.png'),
    require('@/assets/images/notebook-layers/line-2.png'),
    require('@/assets/images/notebook-layers/line-3.png'),
    require('@/assets/images/notebook-layers/line-4.png'),
    require('@/assets/images/notebook-layers/line-5.png'),
    require('@/assets/images/notebook-layers/line-6.png'),
  ],
};

export function LaunchScreen({ onLayout }: Pick<ViewProps, 'onLayout'>) {
  const reduceMotion = useReducedMotion();
  const bounce = useSharedValue(1);
  const tagline = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      tagline.value = withTiming(1, { duration: 400 });
      return;
    }
    bounce.value = withDelay(
      BOUNCE_AT,
      withSequence(
        withTiming(1.06, { duration: 240, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 8, stiffness: 170, mass: 0.8 }),
      ),
    );
    tagline.value = withDelay(TAGLINE_AT, withSpring(1, SETTLE));
  }, [reduceMotion, bounce, tagline]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: bounce.value }] }));
  const taglineStyle = useAnimatedStyle(() => ({
    opacity: tagline.value,
    transform: [{ translateY: (1 - tagline.value) * 6 }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <PaperBackground>
        <View style={styles.center}>
          <Animated.View style={[styles.tile, iconStyle]} accessibilityLabel="Margin">
            <Image source={LAYERS.base} style={styles.layer} />
            <Piece source={LAYERS.pageA} at={PAGE_A_AT} from={{ y: 14 }} still={reduceMotion} />
            <Piece source={LAYERS.pageB} at={PAGE_B_AT} from={{ y: 14 }} still={reduceMotion} />
            {LAYERS.lines.map((line, i) => (
              <Piece
                key={i}
                source={line}
                at={FIRST_LINE_AT + i * LINE_GAP}
                from={{ x: -6 }}
                still={reduceMotion}
              />
            ))}
          </Animated.View>
          {/* Below the notebook, without moving it off centre. */}
          <Animated.View style={[styles.tagline, taglineStyle]}>
            <Eyebrow style={styles.taglineText}>Close the gap</Eyebrow>
          </Animated.View>
        </View>
      </PaperBackground>
    </View>
  );
}

/** One layer of the notebook, sliding and fading into place at its time. */
function Piece({
  source,
  at,
  from,
  still,
}: {
  source: ImageSource;
  at: number;
  from: { x?: number; y?: number };
  still: boolean;
}) {
  const shown = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) shown.value = withDelay(at, withSpring(1, SETTLE));
  }, [still, at, shown]);
  const style = useMovingIn(shown, from);
  return (
    <Animated.View style={[styles.layer, style]}>
      <Image source={source} style={styles.fill} />
    </Animated.View>
  );
}

function useMovingIn(shown: SharedValue<number>, from: { x?: number; y?: number }) {
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, shown.value * 1.4),
    transform: [
      { translateX: (1 - shown.value) * (from.x ?? 0) },
      { translateY: (1 - shown.value) * (from.y ?? 0) },
    ],
  }));
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // Pieces slide in from outside the tile, so the tile clips them like the
  // real icon's rounded corners.
  tile: {
    width: LAUNCH_ICON_SIZE,
    height: LAUNCH_ICON_SIZE,
    borderRadius: TILE_RADIUS,
    overflow: 'hidden',
  },
  layer: { position: 'absolute', width: LAUNCH_ICON_SIZE, height: LAUNCH_ICON_SIZE },
  fill: { width: '100%', height: '100%' },
  tagline: {
    position: 'absolute',
    top: '50%',
    marginTop: LAUNCH_ICON_SIZE / 2 + 22,
  },
  taglineText: { fontSize: 11, lineHeight: 14, letterSpacing: 1.6 },
});
