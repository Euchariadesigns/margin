/**
 * Design tokens: the ONE place for Margin's colors, spacing and type.
 *
 * Every screen reads its look from here instead of typing colors or sizes
 * directly. When the Figma variables are ready, they replace the values
 * below, and the whole app updates together.
 *
 * `brand` holds the real values from the Figma design. `palettes` below
 * are still plain placeholders for screens not designed yet.
 */
import { useColorScheme } from 'react-native';

/** Colours from the Figma design (intro and launch screens). */
export const brand = {
  paper: '#FBFBFB', // screen background, under the paper texture
  card: '#FFFFFF',
  ink: '#242424', // main text, and text that's been read
  inkSoft: '#8E8E93', // intro words not read yet (they turn dark)
  inkMuted: '#6E6E73', // small secondary text: a bit darker than inkSoft so it's easy to read
  accent: '#B4CF03', // lime (not used right now)
  buttonTop: '#2E2E2E', // button: black, fading slightly darker downwards
  buttonBottom: '#262626',
  onButton: '#FFFFFF',
  hairline: 'rgba(0, 0, 0, 0.08)', // thin divider lines
  fill: '#F7F7F7', // light grey: the time pill, and a switch that's off
  scrim: 'rgba(0, 0, 0, 0.5)', // dims the screen behind the first-time guide
} as const;

/** Shared sizes, so every card and button looks the same everywhere. */
export const layout = {
  screenMargin: 16, // space between the screen edge and cards
  cardRadius: 20,
  cardPadding: 16,
  buttonHeight: 54,
  buttonMinWidth: 193,
} as const;

export type Palette = {
  background: string;
  text: string;
};

const palettes: Record<'light' | 'dark', Palette> = {
  light: {
    background: '#FFFFFF',
    text: '#000000',
  },
  dark: {
    background: '#000000',
    text: '#FFFFFF',
  },
};

export const space = {
  screen: 24,
  gap: 16,
} as const;

export const type = {
  title: 28,
  body: 17,
} as const;

/** Returns the light or dark color set, following the phone's setting. */
export function useColors(): Palette {
  return useColorScheme() === 'dark' ? palettes.dark : palettes.light;
}
