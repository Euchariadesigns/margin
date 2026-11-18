/**
 * The font files, for the website: small .woff2 copies of the same fonts,
 * with only the letters and marks Margin uses (English, accented letters,
 * curly quotes, dashes, •, → ...). About 225 KB in all instead of 1.2 MB,
 * so Margin opens sooner on mobile data.
 *
 * Made by scripts/make-web-fonts.sh. Run it again if the app ever needs
 * letters these don't have (another language, for example).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- font files are required, like images */
export const fontFiles = {
  CormorantUpright_600SemiBold: require('@/assets/fonts/web/CormorantUpright_600SemiBold.woff2'),
  CormorantUpright_700Bold: require('@/assets/fonts/web/CormorantUpright_700Bold.woff2'),
  Nunito_400Regular: require('@/assets/fonts/web/Nunito_400Regular.woff2'),
  Nunito_500Medium: require('@/assets/fonts/web/Nunito_500Medium.woff2'),
  Nunito_600SemiBold: require('@/assets/fonts/web/Nunito_600SemiBold.woff2'),
  Nunito_700Bold: require('@/assets/fonts/web/Nunito_700Bold.woff2'),
  Caveat_700Bold: require('@/assets/fonts/web/Caveat_700Bold.woff2'),
};
