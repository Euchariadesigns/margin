/**
 * Camera for photographing the notebook page.
 * Handles asking for camera permission, then shows the camera preview
 * and a shutter button.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { CameraIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { BodyText } from '@/components/ui/text';
import { layout } from '@/theme/tokens';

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
  if (!permission) return <View style={styles.wrap} />;

  if (!permission.granted) {
    // Not asked yet (or can ask again): ask.
    if (permission.canAskAgain) {
      return (
        <View style={styles.message}>
          <BodyText style={styles.center}>
            Margin needs the camera to photograph your notebook page.
          </BodyText>
          <PillButton label="Allow camera" onPress={requestPermission} />
        </View>
      );
    }
    // Refused for good: only the phone's Settings can change it.
    return (
      <View style={styles.message}>
        <BodyText style={styles.center}>Camera access is turned off for Margin.</BodyText>
        <PillButton label="Open Settings" onPress={() => Linking.openSettings()} />
        <TextButton label="Save without a photo" onPress={onSaveWithoutPhoto} />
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
      <View style={styles.preview}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
          onCameraReady={() => setReady(true)}
        />
      </View>
      <PillButton
        label="Take photo"
        icon={<CameraIcon />}
        onPress={takePhoto}
        disabled={!ready || busy}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: 16 },
  preview: { flex: 1, borderRadius: layout.cardRadius, overflow: 'hidden' },
  camera: { flex: 1 },
  message: { flex: 1, justifyContent: 'center', gap: 20 },
  center: { textAlign: 'center' },
});
