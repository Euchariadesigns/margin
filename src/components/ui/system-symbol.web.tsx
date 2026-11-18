/**
 * The website's symbols: the same Material symbols as Android, drawn from
 * a tiny font with only the ten Margin uses (about 2 KB, instead of the
 * full 950 KB Material font expo-symbols would download).
 *
 * Adding an icon? Add its Material name and code here, and to
 * scripts/make-web-fonts.sh, then run the script. The codes are in
 * node_modules/expo-symbols/build/android/symbols.json.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- font files are required, like images */
import { useFonts } from 'expo-font';
import type { SymbolViewProps } from 'expo-symbols';
import { Text, View } from 'react-native';

const CODES: Record<string, number> = {
  photo_camera: 0xe412,
  settings: 0xe8b8,
  notifications: 0xe7f4,
  ios_share: 0xe6b8,
  chevron_right: 0xe5cc,
  grid_view: 0xe9b0,
  crop_portrait: 0xe3c5,
  more_horiz: 0xe5d3,
  draw: 0xe746,
  menu_book: 0xea19,
};

const FONT = { MarginIcons: require('@/assets/fonts/web/MarginIcons.woff2') };

export function SystemSymbol({ name, size = 24, tintColor, style }: SymbolViewProps) {
  const [loaded] = useFonts(FONT);
  const material =
    typeof name === 'object' && name !== null
      ? ((name as { web?: string; android?: string }).web ??
        (name as { android?: string }).android)
      : undefined;
  const code = material ? CODES[material] : undefined;
  if (__DEV__ && material && code === undefined) {
    console.warn(`Icon "${material}" isn't in the website's icon font (system-symbol.web.tsx).`);
  }
  return (
    <View style={[{ width: size, height: size }, style]}>
      {loaded && code !== undefined && (
        <Text
          aria-hidden
          style={{
            fontFamily: 'MarginIcons',
            color: typeof tintColor === 'string' ? tintColor : undefined,
            fontSize: size,
            lineHeight: size,
          }}>
          {String.fromCharCode(code)}
        </Text>
      )}
    </View>
  );
}
