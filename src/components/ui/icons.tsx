/** Icons: the two drawn in Figma, plus the system camera symbol. */
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';

import { brand } from '@/theme/tokens';

/** The X for leaving a session (Figma "cancel-01"). */
export function CloseIcon() {
  return (
    <Image source={require('@/assets/images/icons/close.svg')} style={{ width: 20, height: 20 }} />
  );
}

/** The clock on the start button (Figma "clock-03"), white. */
export function ClockIcon() {
  return (
    <Image source={require('@/assets/images/icons/clock.svg')} style={{ width: 20, height: 20 }} />
  );
}

/** The camera on the photo button (Figma uses the system camera symbol). */
export function CameraIcon() {
  return (
    <SymbolView
      name={{ ios: 'camera', android: 'photo_camera' }}
      size={22}
      tintColor={brand.onButton}
    />
  );
}
