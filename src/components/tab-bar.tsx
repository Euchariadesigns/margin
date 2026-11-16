/**
 * Margin's own tab bar (Figma: the white pill at the bottom of Practice
 * and Notes).
 *
 * - A white pill floating above the bottom of the screen, with one icon
 *   per area. No labels, like the design; screen readers still hear
 *   "Practice" and "Notes".
 * - The selected area sits in a roomy grey pill, which glides across on a
 *   calm spring when you switch, with a light tap of vibration.
 *
 * Screens under it leave room for it with useTabBarRoom().
 */
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { SymbolView } from 'expo-symbols';
import { useEffect, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brand } from '@/theme/tokens';

/** Sizes from the Figma design: a 200 × 56 pill with two 92-wide tabs. */
const BAR_HEIGHT = 56;
const PADDING = 4;
const TAB_WIDTH = 92;
const TAB_GAP = 8;
/** Space between the pill and the bottom edge (above the home bar). */
const BOTTOM_GAP = 18;
const GLIDE = { duration: 450, dampingRatio: 0.85 } as const;

type SymbolName = ComponentProps<typeof SymbolView>['name'];

/** Each tab's icon and spoken name, by route name. */
const TABS: Record<string, { icon: SymbolName; label: string }> = {
  index: { icon: { ios: 'pencil.and.scribble', android: 'edit_note' }, label: 'Practice' },
  notes: { icon: { ios: 'book.closed', android: 'menu_book' }, label: 'Notes' },
};

/** How much room to leave at the bottom of a tab screen, so nothing hides under the bar. */
export function useTabBarRoom(): number {
  const insets = useSafeAreaInsets();
  return insets.bottom + BOTTOM_GAP + BAR_HEIGHT + 16;
}

export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(state.index * (TAB_WIDTH + TAB_GAP));

  useEffect(() => {
    const to = state.index * (TAB_WIDTH + TAB_GAP);
    x.set(reduceMotion ? to : withSpring(to, GLIDE));
  }, [state.index, reduceMotion, x]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + BOTTOM_GAP }]} pointerEvents="box-none">
      <View style={styles.bar} accessibilityRole="tablist">
        <Animated.View style={[styles.selected, pillStyle]} />
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = index === state.index;
          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              Haptics.selectionAsync().catch(() => {});
              navigateToTab(route.key);
            }
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              style={styles.tab}>
              <SymbolView name={tab.icon} size={22} tintColor={brand.ink} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    height: BAR_HEIGHT,
    padding: PADDING,
    flexDirection: 'row',
    gap: TAB_GAP,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#FFFFFF',
    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.08), 0px 1px 3px rgba(0, 0, 0, 0.04)',
  },
  // The grey pill behind the selected icon: almost the full height of the
  // bar, so there's plenty of room around the icon.
  selected: {
    position: 'absolute',
    top: PADDING - 1,
    left: PADDING - 1,
    width: TAB_WIDTH,
    height: BAR_HEIGHT - PADDING * 2,
    borderRadius: BAR_HEIGHT / 2,
    backgroundColor: '#EFEFEF',
  },
  tab: { width: TAB_WIDTH, alignItems: 'center', justifyContent: 'center' },
});
