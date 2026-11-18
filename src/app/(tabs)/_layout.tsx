/**
 * Margin's two main areas, Practice and Notes, with Margin's own tab bar
 * (the white pill from the Figma design; see components/tab-bar).
 *
 * The first-time guide sits here, above both tabs, because it moves
 * between them.
 */
import { Tabs } from 'expo-router';

import { FirstTimeGuide } from '@/components/first-time-guide';
import { TabBar } from '@/components/tab-bar';

export default function TabsLayout() {
  return (
    <>
      <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
        <Tabs.Screen name="index" options={{ title: 'Practice' }} />
        <Tabs.Screen name="notes" options={{ title: 'Notes' }} />
      </Tabs>
      <FirstTimeGuide />
    </>
  );
}
