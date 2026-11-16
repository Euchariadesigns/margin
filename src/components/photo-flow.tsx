/**
 * Taking the photo of the notebook page, full screen. Used at the end of a
 * session and to add or retake a note's photo later.
 *
 * 1. Camera: the preview in a rounded frame with white corner guides, a
 *    hint, and a round shutter button.
 * 2. Photo check: the photo, "Can you read it?", "Save page" or "Retake".
 * 3. Camera not allowed: why Margin needs it, a button to allow it (or to
 *    open Settings if it was refused for good), and, at the end of a
 *    session only, "Save without a photo" so the session isn't lost.
 *
 * The X goes back without saving anything.
 */
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRef, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PaperBackground } from '@/components/paper-background';
import { Card } from '@/components/ui/card';
import { CameraIcon, CloseIcon } from '@/components/ui/icons';
import { PillButton, TextButton } from '@/components/ui/pill-button';
import { TopBar } from '@/components/ui/top-bar';
import { BodyText, Headline } from '@/components/ui/text';
import { discardTempPhoto } from '@/data/photos';
import { brand, layout } from '@/theme/tokens';

type Props = {
  /** Called with the just-taken photo (a temporary file) when they tap "Save page". */
  onSave: (tempPhoto: string) => void;
  /** Back without a photo. */
  onCancel: () => void;
  /** Only at the end of a session: lets them finish if the camera is refused. */
  onSaveWithoutPhoto?: () => void;
  /** True while the parent is saving, so buttons can't be tapped twice. */
  saving?: boolean;
};

export function PhotoFlow({ onSave, onCancel, onSaveWithoutPhoto, saving }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);

  function cancel() {
    if (photo) discardTempPhoto(photo);
    onCancel();
  }

  function retake() {
    if (photo) discardTempPhoto(photo);
    setPhoto(null);
  }

  let title = 'Photo of your page';
  let content: ReactNode = null;
  if (!permission) {
    content = <View style={styles.fill} />; // still checking
  } else if (photo) {
    title = 'Your page';
    content = (
      <>
        <View style={styles.frame}>
          <Image source={{ uri: photo }} style={styles.fill} contentFit="cover" />
        </View>
        <BodyText style={styles.hint}>Can you read it? If it’s blurry, take it again.</BodyText>
        <View style={styles.actions}>
          <PillButton label="Save page" onPress={() => onSave(photo)} disabled={saving} />
          <TextButton label="Retake" onPress={retake} />
        </View>
      </>
    );
  } else if (!permission.granted) {
    const canAsk = permission.canAskAgain;
    content = (
      <>
        <View style={styles.fill} />
        <View style={styles.askGroup}>
          <Card style={styles.iconCircle}>
            <CameraIcon color={brand.ink} />
          </Card>
          <Headline style={styles.askTitle}>Allow the camera</Headline>
          <BodyText style={styles.center}>
            {canAsk
              ? 'Margin uses your camera only to photograph your page. Your photo stays on your phone. Only you can see it.'
              : 'The camera is turned off for Margin. You can turn it on in your phone’s Settings. Your photo stays on your phone.'}
          </BodyText>
        </View>
        <View style={styles.fill} />
        <View style={styles.actions}>
          {canAsk ? (
            <PillButton label="Allow camera" icon={<CameraIcon />} onPress={requestPermission} />
          ) : (
            <PillButton label="Open Settings" onPress={() => Linking.openSettings()} />
          )}
          {onSaveWithoutPhoto && !canAsk && (
            <TextButton label="Save without a photo" onPress={onSaveWithoutPhoto} />
          )}
        </View>
      </>
    );
  } else {
    content = <Camera onTaken={setPhoto} />;
  }

  return (
    <PaperBackground>
      <TopBar
        title={title}
        left={
          <Pressable
            onPress={cancel}
            hitSlop={16}
            accessibilityRole="button"
            accessibilityLabel="Back">
            <CloseIcon />
          </Pressable>
        }
      />
      <Body>{content}</Body>
    </PaperBackground>
  );
}

function Body({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.body, { paddingBottom: insets.bottom + 16 }]}>{children}</View>;
}

/** The live camera with the page guides and the shutter. */
function Camera({ onTaken }: { onTaken: (uri: string) => void }) {
  const cameraRef = useRef<CameraView>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  async function takePhoto() {
    if (!cameraRef.current || busy) return;
    setBusy(true);
    try {
      const taken = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (taken?.uri) onTaken(taken.uri);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <View style={styles.frame}>
        <CameraView
          ref={cameraRef}
          style={styles.fill}
          facing="back"
          onCameraReady={() => setReady(true)}
        />
        <PageGuides />
      </View>
      <BodyText style={styles.hint}>Fit your whole page inside the corners.</BodyText>
      <View style={styles.actions}>
        <Pressable
          onPress={takePhoto}
          disabled={!ready || busy}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={({ pressed }) => [
            styles.shutterRing,
            (!ready || busy) && styles.dim,
            pressed && styles.shutterPressed,
          ]}>
          <View style={styles.shutter} />
        </Pressable>
      </View>
    </>
  );
}

/** Four white corners showing where the page should go. */
function PageGuides() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.corner, styles.topLeft]} />
      <View style={[styles.corner, styles.topRight]} />
      <View style={[styles.corner, styles.bottomLeft]} />
      <View style={[styles.corner, styles.bottomRight]} />
    </View>
  );
}

const GUIDE_INSET = 22;
const GUIDE_SIZE = 26;
const SHUTTER = 76;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  body: { flex: 1, paddingHorizontal: layout.screenMargin, paddingTop: 16 },
  center: { textAlign: 'center' },
  // The photo is 3:4, like a page; on small phones it gets a little shorter.
  frame: {
    width: '100%',
    flexShrink: 1,
    aspectRatio: 3 / 4,
    alignSelf: 'center',
    borderRadius: layout.cardRadius,
    overflow: 'hidden',
    backgroundColor: '#E9E9EB',
  },
  hint: { textAlign: 'center', marginTop: 12 },
  actions: { flexGrow: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 },
  askGroup: { alignItems: 'center', gap: 16, paddingHorizontal: 21 },
  askTitle: { fontSize: 36, lineHeight: 44 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: { position: 'absolute', width: GUIDE_SIZE, height: GUIDE_SIZE, borderColor: '#FFFFFF' },
  topLeft: {
    top: GUIDE_INSET,
    left: GUIDE_INSET,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: GUIDE_INSET,
    right: GUIDE_INSET,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: GUIDE_INSET,
    left: GUIDE_INSET,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: GUIDE_INSET,
    right: GUIDE_INSET,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 8,
  },
  shutterRing: {
    width: SHUTTER,
    height: SHUTTER,
    borderRadius: SHUTTER / 2,
    borderWidth: 2,
    borderColor: brand.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutter: {
    width: SHUTTER - 14,
    height: SHUTTER - 14,
    borderRadius: (SHUTTER - 14) / 2,
    backgroundImage: `linear-gradient(180deg, ${brand.buttonTop} 0%, ${brand.buttonBottom} 100%)`,
    boxShadow: '0px 1.74px 3.49px rgba(0, 0, 0, 0.07)',
  },
  shutterPressed: { transform: [{ scale: 0.94 }] },
  dim: { opacity: 0.5 },
});
