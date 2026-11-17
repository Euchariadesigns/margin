/**
 * The paper look from the Figma design: an off-white screen with a
 * crumpled-paper photo on top at 20%.
 *
 * The photo is placed exactly as in Figma (which was drawn 375 wide),
 * scaled to the phone's width.
 */
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { brand } from '@/theme/tokens';

const FIGMA_WIDTH = 375;
const PHOTO = { left: -195.35, top: -60.17, width: 658.08, height: 930.52 };

/**
 * On the web the paper and the icon come from public/, which the page
 * asks for straight away (see public/index.html), so they're ready when
 * the intro appears instead of popping in late.
 */
const PAPER =
  Platform.OS === 'web'
    ? { uri: '/paper-texture.png' }
    : require('@/assets/images/paper-texture.png');
const TILE =
  Platform.OS === 'web'
    ? { uri: '/notebook-tile.png' }
    : require('@/assets/images/notebook-tile.png');

export function PaperBackground({ children }: { children?: ReactNode }) {
  const { width } = useWindowDimensions();
  const k = width / FIGMA_WIDTH;
  return (
    <View style={styles.screen}>
      <Image
        source={PAPER}
        contentFit="cover"
        style={{
          position: 'absolute',
          left: PHOTO.left * k,
          top: PHOTO.top * k,
          width: PHOTO.width * k,
          height: PHOTO.height * k,
          opacity: 0.2,
        }}
      />
      {children}
    </View>
  );
}

/** The blue notebook icon. Figma sizes: 87 on launch, 49 on the intro. */
export function NotebookIcon({ size }: { size: number }) {
  return <Image source={TILE} style={{ width: size, height: size }} accessibilityLabel="Margin" />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: brand.paper, overflow: 'hidden' },
});
