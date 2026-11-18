/**
 * Margin's own tab bar (Figma: the white pill at the bottom of Practice
 * and Notes).
 *
 * - A pill floating above the bottom of the screen, with one icon per area.
 *   On iPhones with iOS 26 it is Apple's Liquid Glass (see-through, bends
 *   the screen behind it); elsewhere it's a soft white pill. No labels,
 *   like the design; screen readers still hear "Practice" and "Notes".
 * - The selected icon is black; the other is grey (Apple's grey for
 *   unselected tabs).
 * - The selected area sits in a grey pill (sized like the Muse app's),
 *   which glides across on a calm spring when you switch, with a light tap
 *   of vibration.
 *
 * Screens under it leave room for it with useTabBarRoom().
 */
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/tabs';
import type { SymbolView } from 'expo-symbols';
import { SystemSymbol } from '@/components/ui/system-symbol';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { withWebName } from '@/components/ui/icons';
import { useGuideTarget } from '@/logic/guide-targets';
import { brand } from '@/theme/tokens';

/**
 * Sizes matched to the Muse app's bar: a 62pt-tall pill; the grey selected
 * pill is 84 × 54 with a 26pt icon, so there's about 29pt either side of
 * the icon and 14pt above and below it.
 */
const BAR_HEIGHT = 62;
const PADDING = 4;
const TAB_WIDTH = 84;
const TAB_GAP = 4;
const ICON_SIZE = 26;
/** Space between the pill and the bottom edge (above the home bar). */
const BOTTOM_GAP = 18;
const GLIDE = { duration: 450, dampingRatio: 0.85 } as const;

/** Liquid Glass only exists on iOS 26 and up (and is missing in some iOS 26 betas). */
const USE_GLASS = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type SymbolName = ComponentProps<typeof SymbolView>['name'];

/** Each tab's icon and spoken name, by route name. */
const TABS: Record<string, { icon: SymbolName; label: string }> = {
  index: { icon: { ios: 'pencil.and.scribble', android: 'draw' }, label: 'Practice' },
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
  // The first-time guide points at the Notes tab.
  const notesTarget = useGuideTarget('notes');

  useEffect(() => {
    const to = state.index * (TAB_WIDTH + TAB_GAP);
    x.set(reduceMotion ? to : withSpring(to, GLIDE));
  }, [state.index, reduceMotion, x]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + BOTTOM_GAP }]} pointerEvents="box-none">
      <BarBackground>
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
              {...(route.name === 'notes' ? notesTarget : {})}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              style={styles.tab}>
              <SystemSymbol
                name={withWebName(tab.icon)}
                size={ICON_SIZE}
                weight="medium"
                tintColor={focused ? brand.ink : brand.inkSoft}
              />
            </Pressable>
          );
        })}
      </BarBackground>
    </View>
  );
}

/**
 * Liquid Glass where the phone has it, otherwise the soft white pill.
 * The glass is a layer behind the icons, not around them: icons placed
 * inside the glass get Apple's see-through treatment, which made the
 * unselected icon look grey instead of Margin's black.
 */
function BarBackground({ children }: { children: ReactNode }) {
  return (
    <View style={[styles.bar, !USE_GLASS && styles.plainBar]} accessibilityRole="tablist">
      {USE_GLASS && (
        <GlassView
          style={styles.glass}
          glassEffectStyle="regular"
          colorScheme="light"
          pointerEvents="none"
        />
      )}
      {children}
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
  },
  glass: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: BAR_HEIGHT / 2,
  },
  plainBar: {
    backgroundColor: '#FCFCFC',
    boxShadow:
      '0px 8px 24px rgba(0, 0, 0, 0.08), 0px 1px 3px rgba(0, 0, 0, 0.04), inset 0px 0px 0px 1px #FFFFFF',
  },
  // The grey pill behind the selected icon: the full height of the bar
  // inside its edge. Slightly see-through so the glass still shows.
  selected: {
    position: 'absolute',
    top: PADDING,
    left: PADDING,
    width: TAB_WIDTH,
    height: BAR_HEIGHT - PADDING * 2,
    borderRadius: (BAR_HEIGHT - PADDING * 2) / 2,
    backgroundColor: 'rgba(120, 120, 128, 0.14)',
  },
  tab: { width: TAB_WIDTH, alignItems: 'center', justifyContent: 'center' },
});
