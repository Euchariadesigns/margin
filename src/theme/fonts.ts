/**
 * Margin's fonts.
 *
 * The Figma design uses SF Pro Rounded and Bradley Hand. Both come built
 * into iPhones, so iPhone uses them directly. Android doesn't have them
 * (and Apple doesn't allow adding them), so Android uses the closest free
 * look-alikes: Nunito (rounded) and Caveat (handwritten).
 */
import { Caveat_700Bold } from '@expo-google-fonts/caveat';
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import { Platform, type TextStyle } from 'react-native';

type Weight = 'regular' | 'medium' | 'semibold' | 'bold';

const iosWeight = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;
const androidFamily = {
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
} as const;

/** The rounded font at the given weight. */
export function rounded(weight: Weight): TextStyle {
  return Platform.OS === 'ios'
    ? { fontFamily: 'ui-rounded', fontWeight: iosWeight[weight] }
    : { fontFamily: androidFamily[weight] };
}

/** The handwritten font (the founder's signature), at the Figma size. */
export function handwriting(size: number): TextStyle {
  return Platform.OS === 'ios'
    ? { fontFamily: 'BradleyHandITCTT-Bold', fontSize: size }
    : // Caveat is drawn smaller than Bradley Hand, so it's bumped up a little.
      { fontFamily: 'Caveat_700Bold', fontSize: Math.round(size * 1.22) };
}

/** Fonts to load on launch. iPhone has its fonts built in, so needs none. */
export const fontsToLoad: Record<string, number> =
  Platform.OS === 'ios'
    ? {}
    : { Nunito_400Regular, Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Caveat_700Bold };
