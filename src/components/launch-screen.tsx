/**
 * What people see the moment Margin opens: the blue notebook, centred on
 * the paper background (Figma: "immediately they open the app").
 *
 * The phone's own launch screen (set in app.json) shows the same icon on
 * the same off-white, but it can't show the paper texture. This screen
 * takes over straight after, with the texture, then fades away once the
 * app is ready.
 */
import { StyleSheet, View, type ViewProps } from 'react-native';

import { NotebookIcon, PaperBackground } from '@/components/paper-background';

/** Icon size in the Figma launch screen. */
export const LAUNCH_ICON_SIZE = 87;

export function LaunchScreen({ onLayout }: Pick<ViewProps, 'onLayout'>) {
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      <PaperBackground>
        <View style={styles.center}>
          <NotebookIcon size={LAUNCH_ICON_SIZE} />
        </View>
      </PaperBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
