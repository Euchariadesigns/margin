/**
 * The live camera for photographing a notebook page (website).
 *
 * Written by hand rather than using expo-camera's web camera, which asks
 * for no particular size, so phones give their smallest video (640 × 480)
 * and handwriting comes out blurry. This one:
 * - asks for a sharp picture (up to 1920 × 2560),
 * - on Android phones with several back lenses, picks the main one
 *   (Chrome can otherwise pick the ultra-wide, which makes the page look
 *   far away and can't focus up close),
 * - keeps focusing as the phone moves, where the phone allows it,
 * - saves exactly what the frame shows, at most 1600 pixels tall.
 */
import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

export type PageCameraHandle = {
  /** Takes the photo; returns it (a "data:image/jpeg" text), or nothing if it failed. */
  takePhoto: () => Promise<string | undefined>;
};

/** Ask for a sharp 3:4 picture; the phone gives the closest it has. */
const SHARP = { width: { ideal: 2560 }, height: { ideal: 1920 } };
/** The saved photo's longest side, in pixels: sharp enough for handwriting. */
const SAVED_LONG_SIDE = 1600;
const SAVED_QUALITY = 0.82;

export function PageCamera({
  ref,
  onReady,
}: {
  ref: Ref<PageCameraHandle>;
  onReady: () => void;
}) {
  const video = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    openBackCamera()
      .then((opened) => {
        stream = opened;
        const element = video.current;
        if (cancelled || !element) return stopCamera(opened);
        element.srcObject = opened;
        element.onloadeddata = () => onReady();
        element.play().catch(() => {});
      })
      .catch(() => {
        // No camera, or it was refused: the shutter just stays dimmed.
      });
    return () => {
      cancelled = true;
      if (stream) stopCamera(stream);
    };
    // onReady only matters once, when the picture first arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    async takePhoto() {
      const element = video.current;
      return element ? capture(element) : undefined;
    },
  }));

  return (
    <video
      ref={video}
      autoPlay
      muted
      playsInline
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
}

async function openBackCamera(): Promise<MediaStream> {
  const ask = (video: MediaTrackConstraints) =>
    navigator.mediaDevices.getUserMedia({ audio: false, video });
  let stream = await ask({ facingMode: { ideal: 'environment' }, ...SHARP });

  // Android names its cameras "camera2 0, facing back", "camera2 2, facing
  // back"...; 0 is the main one. (iPhones already give the main one.)
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const main = devices.find(
      (d) => d.kind === 'videoinput' && /camera2? 0\b/.test(d.label) && /back/i.test(d.label),
    );
    const current = stream.getVideoTracks()[0]?.getSettings().deviceId;
    if (main && current && main.deviceId !== current) {
      stopCamera(stream);
      stream = await ask({ deviceId: { exact: main.deviceId }, ...SHARP });
    }
  } catch {
    // Keep the camera we have.
  }

  keepFocusing(stream);
  return stream;
}

/** Continuous autofocus, where the phone allows it (Chrome on Android). */
function keepFocusing(stream: MediaStream) {
  const track = stream.getVideoTracks()[0];
  const can = track?.getCapabilities?.() as { focusMode?: string[] } | undefined;
  if (can?.focusMode?.includes('continuous')) {
    track
      .applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] })
      .catch(() => {});
  }
}

function stopCamera(stream: MediaStream) {
  stream.getTracks().forEach((track) => track.stop());
}

/** The part of the video the frame shows (it fills the frame and is trimmed to fit), as a JPEG. */
function capture(element: HTMLVideoElement): string | undefined {
  const { videoWidth, videoHeight, clientWidth, clientHeight } = element;
  if (!videoWidth || !videoHeight || !clientWidth || !clientHeight) return undefined;

  // What "fill the frame" keeps of the video.
  const frameRatio = clientWidth / clientHeight;
  let sw = videoWidth;
  let sh = videoHeight;
  if (videoWidth / videoHeight > frameRatio) sw = videoHeight * frameRatio;
  else sh = videoWidth / frameRatio;
  const sx = (videoWidth - sw) / 2;
  const sy = (videoHeight - sh) / 2;

  const scale = Math.min(1, SAVED_LONG_SIDE / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const context = canvas.getContext('2d');
  if (!context) return undefined;
  context.imageSmoothingQuality = 'high';
  context.drawImage(element, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', SAVED_QUALITY);
}
