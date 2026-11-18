/**
 * Icons. Two are drawn in Figma (the X and the clock); the rest are the
 * phone's own symbols (SF Symbols on iPhone, Material on Android), which
 * stay crisp at any size and match the system.
 */
import { Image } from 'expo-image';
import type { SymbolView } from 'expo-symbols';
import { SystemSymbol } from '@/components/ui/system-symbol';
import type { ComponentProps } from 'react';

import { brand } from '@/theme/tokens';

/** The X for leaving a screen (Figma "cancel-01"). */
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

type SymbolName = ComponentProps<typeof SymbolView>['name'];

/**
 * A system symbol, dark by default. On the web it uses the same Material
 * symbol as Android (without a web name, nothing would show).
 */
function SystemIcon({
  name,
  size = 20,
  color = brand.ink,
}: {
  name: SymbolName;
  size?: number;
  color?: string;
}) {
  return <SystemSymbol name={withWebName(name)} size={size} tintColor={color} />;
}

/** Adds the Android symbol as the web one, when no web symbol is given. */
export function withWebName(name: SymbolName): SymbolName {
  if (typeof name !== 'object' || name === null || !('android' in name) || 'web' in name) {
    return name;
  }
  return { ...name, web: name.android } as SymbolName;
}

/** The camera on the photo buttons, white (for the dark button). */
export function CameraIcon({ color = brand.onButton }: { color?: string }) {
  return <SystemIcon name={{ ios: 'camera', android: 'photo_camera' }} size={22} color={color} />;
}

/** Settings, on Practice. */
export function GearIcon() {
  return <SystemIcon name={{ ios: 'gearshape', android: 'settings' }} size={22} />;
}

/** The bell on "Set reminder", white. */
export function BellIcon() {
  return <SystemIcon name={{ ios: 'bell', android: 'notifications' }} color={brand.onButton} />;
}

/** Share Margin. */
export function ShareIcon() {
  return <SystemIcon name={{ ios: 'square.and.arrow.up', android: 'ios_share' }} size={22} />;
}

/** The small arrow at the end of a tappable row. */
export function ChevronIcon() {
  return (
    <SystemIcon
      name={{ ios: 'chevron.right', android: 'chevron_right' }}
      size={18}
      color={brand.inkSoft}
    />
  );
}

/** Switch Notes to the grid. */
export function GridIcon() {
  return <SystemIcon name={{ ios: 'square.grid.2x2', android: 'grid_view' }} size={22} />;
}

/** Switch Notes to one note at a time. */
export function OneNoteIcon() {
  return <SystemIcon name={{ ios: 'rectangle.portrait', android: 'crop_portrait' }} size={22} />;
}

/** The ••• on a note in the grid. */
export function MoreIcon({ color = brand.inkSoft }: { color?: string }) {
  return <SystemIcon name={{ ios: 'ellipsis', android: 'more_horiz' }} size={16} color={color} />;
}
