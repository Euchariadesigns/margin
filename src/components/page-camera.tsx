/**
 * The live camera for photographing a notebook page (phone apps).
 * The website has its own: page-camera.web.tsx.
 */
import { CameraView } from 'expo-camera';
import { useImperativeHandle, useRef, type Ref } from 'react';
import { StyleSheet } from 'react-native';

export type PageCameraHandle = {
  /** Takes the photo; returns it (a temporary file), or nothing if it failed. */
  takePhoto: () => Promise<string | undefined>;
};

export function PageCamera({
  ref,
  onReady,
}: {
  ref: Ref<PageCameraHandle>;
  onReady: () => void;
}) {
  const camera = useRef<CameraView>(null);
  useImperativeHandle(ref, () => ({
    async takePhoto() {
      const taken = await camera.current?.takePictureAsync({ quality: 0.7 });
      return taken?.uri;
    },
  }));
  return <CameraView ref={camera} style={styles.fill} facing="back" onCameraReady={onReady} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
