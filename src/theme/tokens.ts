/**
 * Design tokens: the ONE place for Margin's colors, spacing and type.
 *
 * Every screen reads its look from here instead of typing colors or sizes
 * directly. When the Figma variables are ready, they replace the values
 * below, and the whole app updates together.
 *
 * TEMPORARY: these are plain black/white placeholders, not a design.
 */
import { useColorScheme } from 'react-native';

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
