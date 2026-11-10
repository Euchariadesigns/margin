/**
 * Margin's fonts.
 *
 * - Rounded (SF Pro Rounded): everything you read as the app talking:
 *   labels, instructions, buttons.
 * - Serif (Cormorant Upright, as in the Figma practice screen): the
 *   thoughts: the question, the timer,
 *   headlines. One serif family only, so the screens feel like one book.
 * - Handwriting (Bradley Hand): the founder's signature.
 *
 * SF Pro Rounded and Bradley Hand come built into iPhones. Android doesn't
 * have them (and Apple doesn't allow adding them), so Android uses the
 * closest free look-alikes: Nunito (rounded) and Caveat (handwritten).
 * Cormorant Upright is a free Google font, bundled for both.
 */
// Each weight is imported on its own, so only these files go into the app
// (importing the whole family would add every weight, about 13 MB).
import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { CormorantUpright_600SemiBold } from '@expo-google-fonts/cormorant-upright/600SemiBold';
import { CormorantUpright_700Bold } from '@expo-google-fonts/cormorant-upright/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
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

/** The serif, for the question, the timer and headlines. */
export function serif(weight: 'semibold' | 'bold'): TextStyle {
  return {
    fontFamily: weight === 'bold' ? 'CormorantUpright_700Bold' : 'CormorantUpright_600SemiBold',
  };
}

/** Fonts to load on launch. iPhone has its rounded and handwriting fonts built in. */
const serifFonts = { CormorantUpright_600SemiBold, CormorantUpright_700Bold };
export const fontsToLoad: Record<string, number> =
  Platform.OS === 'ios'
    ? serifFonts
    : {
        ...serifFonts,
        Nunito_400Regular,
        Nunito_500Medium,
        Nunito_600SemiBold,
        Nunito_700Bold,
        Caveat_700Bold,
      };
