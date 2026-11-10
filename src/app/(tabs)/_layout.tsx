/**
 * The bottom tab bar with Margin's two main areas. It's the phone's own
 * tab bar (the floating glass one on newer iPhones), with a label under
 * each icon so the two are easy to tell apart.
 */
import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="pencil.and.scribble" md="edit_note" />
        <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="notebook">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book.closed', selected: 'book.closed.fill' }}
          md="menu_book"
        />
        <NativeTabs.Trigger.Label>Notebook</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
