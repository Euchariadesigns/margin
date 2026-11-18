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
 *
 * Web: Safari on iPhone and Mac can use Apple's rounded font and Bradley
 * Hand too, so the web asks for those first and falls back to Nunito and
 * Caveat in other browsers.
 */
import { Platform, type TextStyle } from 'react-native';

import { fontFiles } from '@/theme/font-files';

type Weight = 'regular' | 'medium' | 'semibold' | 'bold';

const iosWeight = { regular: '400', medium: '500', semibold: '600', bold: '700' } as const;
const androidFamily = {
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
} as const;

/** True on the web in an Apple browser (iPhone, iPad, Mac), which has Apple's fonts. */
const appleWeb =
  Platform.OS === 'web' &&
  typeof navigator !== 'undefined' &&
  /iPhone|iPad|Macintosh/.test(navigator.userAgent);

/** The rounded font at the given weight. */
export function rounded(weight: Weight): TextStyle {
  if (Platform.OS === 'ios') return { fontFamily: 'ui-rounded', fontWeight: iosWeight[weight] };
  if (Platform.OS === 'web') {
    // A list: the browser uses the first one it has.
    return {
      fontFamily: `ui-rounded, ${androidFamily[weight]}, system-ui, sans-serif`,
      fontWeight: iosWeight[weight],
    };
  }
  return { fontFamily: androidFamily[weight] };
}

/** The handwritten font (the founder's signature), at the Figma size. */
export function handwriting(size: number): TextStyle {
  if (Platform.OS === 'ios') return { fontFamily: 'BradleyHandITCTT-Bold', fontSize: size };
  if (appleWeb) {
    return { fontFamily: '"Bradley Hand", Caveat_700Bold', fontWeight: '700', fontSize: size };
  }
  // Caveat is drawn smaller than Bradley Hand, so it's bumped up a little.
  return { fontFamily: 'Caveat_700Bold', fontSize: Math.round(size * 1.22) };
}

/** The serif, for the question, the timer and headlines. */
export function serif(weight: 'semibold' | 'bold'): TextStyle {
  return {
    fontFamily: weight === 'bold' ? 'CormorantUpright_700Bold' : 'CormorantUpright_600SemiBold',
  };
}

/**
 * Fonts to load on launch. iPhone (and Safari) has its rounded and
 * handwriting fonts built in, so it skips the look-alikes.
 */
const { CormorantUpright_600SemiBold, CormorantUpright_700Bold, ...lookAlikes } = fontFiles;
const serifFonts = { CormorantUpright_600SemiBold, CormorantUpright_700Bold };
export const fontsToLoad: Record<string, number> =
  Platform.OS === 'ios' || appleWeb ? serifFonts : { ...serifFonts, ...lookAlikes };
