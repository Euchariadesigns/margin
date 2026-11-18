/**
 * The font files, for the phone apps: the full fonts from Google Fonts.
 * (The website uses small copies instead: font-files.web.ts.)
 *
 * Each weight is imported on its own, so only these files go into the app
 * (importing the whole family would add every weight, about 13 MB).
 */
import { Caveat_700Bold } from '@expo-google-fonts/caveat/700Bold';
import { CormorantUpright_600SemiBold } from '@expo-google-fonts/cormorant-upright/600SemiBold';
import { CormorantUpright_700Bold } from '@expo-google-fonts/cormorant-upright/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_500Medium } from '@expo-google-fonts/nunito/500Medium';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';

export const fontFiles = {
  CormorantUpright_600SemiBold,
  CormorantUpright_700Bold,
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Caveat_700Bold,
};
