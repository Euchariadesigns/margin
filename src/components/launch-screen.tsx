/**
 * What people see the moment Margin opens: the blue notebook, centred on
 * the paper background (Figma: "immediately they open the app").
 *
 * The phone's own launch screen (set in app.json) shows the same icon on
 * the same off-white, but it can't show the paper texture. This screen
 * takes over straight after, with the texture. The notebook then gives
 * one soft bounce, and the screen fades away once the app is ready.
 */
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
} from 'react-native-reanimated';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';

/** Icon size in the Figma launch screen. */
export const LAUNCH_ICON_SIZE = 87;

/** The bounce: grows a touch, then springs back and settles. */
const BOUNCE_DELAY_MS = 150;
const BOUNCE_SCALE = 1.06;

export function LaunchScreen({ onLayout }: Pick<ViewProps, 'onLayout'>) {
  const reduceMotion = useReducedMotion();
  // Starts at full size, exactly like the phone's launch screen, so the
  // switch between the two can't be seen.
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    scale.value = withDelay(
      BOUNCE_DELAY_MS,
      withSequence(
        withTiming(BOUNCE_SCALE, { duration: 260, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 7, stiffness: 160, mass: 0.8 }),
      ),
    );
  }, [reduceMotion, scale]);

  const bounce = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <PaperBackground>
        <View style={styles.center}>
          <Animated.View style={bounce}>
            <NotebookIcon size={LAUNCH_ICON_SIZE} />
          </Animated.View>
        </View>
      </PaperBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
