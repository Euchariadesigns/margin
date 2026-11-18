/**
 * Where things are on screen, for the first-time guides: they need to
 * know where the Notes tab, the settings gear and the layout switch are,
 * so they can light them up. Each one reports its place with useGuideTarget().
 */
import { useCallback, useEffect, useRef, useSyncExternalStore, type ComponentRef } from 'react';
import type { View } from 'react-native';

export type GuideTarget = 'notes' | 'settings' | 'layout';
export type Rect = { x: number; y: number; width: number; height: number };

let rects: Partial<Record<GuideTarget, Rect>> = {};
const listeners = new Set<() => void>();
const measurers = new Map<GuideTarget, () => void>();

/** Measures everything again (e.g. once the screen has settled). */
export function measureGuideTargets() {
  measurers.forEach((measure) => measure());
}

function save(name: GuideTarget, rect: Rect) {
  const old = rects[name];
  if (
    old &&
    old.x === rect.x &&
    old.y === rect.y &&
    old.width === rect.width &&
    old.height === rect.height
  ) {
    return;
  }
  rects = { ...rects, [name]: rect };
  listeners.forEach((listener) => listener());
}

/** Put `ref` and `onLayout` on the thing the guide should point at. */
export function useGuideTarget(name: GuideTarget) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const measure = useCallback(() => {
    ref.current?.measureInWindow((x, y, width, height) => {
      if (width > 0 && height > 0) save(name, { x, y, width, height });
    });
  }, [name]);
  useEffect(() => {
    measurers.set(name, measure);
    return () => {
      if (measurers.get(name) === measure) measurers.delete(name);
    };
  }, [name, measure]);
  return { ref, onLayout: measure };
}

/** Where everything is right now (updates when something moves). */
export function useGuideRects() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => rects,
  );
}
