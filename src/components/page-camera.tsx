/**
 * Camera for photographing the notebook page.
 * Handles asking for camera permission, then shows the camera preview
 * and a shutter button.
 *
 * TEMPORARY plain look until the Figma designs arrive; the logic stays.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Button, Linking, StyleSheet, View } from 'react-native';

import { PlainText } from '@/components/plain-screen';
import { space } from '@/theme/tokens';

type Props = {
  /** Called with the temporary photo after the shutter is pressed. */
  onCaptured: (tempUri: string) => void;
  /** Shown only if camera access was refused, so the session isn't lost. */
  onSaveWithoutPhoto: () => void;
};

export function PageCamera({ onCaptured, onSaveWithoutPhoto }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  // Still checking.
  if (!permission) return null;

  if (!permission.granted) {
    // Not asked yet (or can ask again): ask.
    if (permission.canAskAgain) {
      return (
        <View style={styles.message}>
          <PlainText>Margin needs the camera to photograph your notebook page.</PlainText>
          <Button title="Allow camera" onPress={requestPermission} />
        </View>
      );
    }
    // Refused for good: only the phone's Settings can change it.
    return (
      <View style={styles.message}>
        <PlainText>Camera access is turned off for Margin.</PlainText>
        <Button title="Open Settings" onPress={() => Linking.openSettings()} />
        <Button title="Save without a photo" onPress={onSaveWithoutPhoto} />
      </View>
    );
  }

  async function takePhoto() {
    if (!cameraRef.current || busy) return;
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) onCaptured(photo.uri);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing="back"
        onCameraReady={() => setReady(true)}
      />
      <Button title="Take photo" onPress={takePhoto} disabled={!ready || busy} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: space.gap },
  camera: { flex: 1 },
  message: { gap: space.gap },
});
