/**
 * An on/off switch, for the website (Figma: Settings card, 649:829).
 *
 * The browser has no iPhone-style switch, so it's drawn here to match the
 * design: a light grey track with a white knob when off, green when on.
 * (iPhone uses Apple's own switch, toggle.ios.tsx; Android, toggle.tsx.)
 */
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { brand } from '@/theme/tokens';

/** Apple's green for "on". */
const ON_COLOR = '#34C759';
const WIDTH = 51;
const HEIGHT = 28;
const KNOB = 24;
const INSET = (HEIGHT - KNOB) / 2;
const TRAVEL = WIDTH - KNOB - INSET * 2;
const MOTION = { duration: 200 };

type Props = { value: boolean; onChange: (on: boolean) => void; label: string };

export function Toggle({ value, onChange, label }: Props) {
  const track = useAnimatedStyle(() => ({
    backgroundColor: withTiming(value ? ON_COLOR : brand.fill, MOTION),
  }));
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(value ? TRAVEL : 0, MOTION) }],
  }));

  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      hitSlop={8}>
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: WIDTH, height: HEIGHT, borderRadius: HEIGHT / 2, padding: INSET },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: brand.card,
    boxShadow: '0px 3px 8px rgba(0, 0, 0, 0.15)',
  },
});
