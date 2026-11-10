/**
 * When the user taps one of Margin's alerts, open the right screen:
 * "Now, write." opens the session, a daily reminder opens Practice, "Your week in Margin" opens Notebook.
 * Works whether the app was closed or already open.
 */
import * as Notifications from 'expo-notifications';
import { router, type Href } from 'expo-router';
import { useEffect } from 'react';

export function useNotificationNavigation(): void {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url === 'string') router.navigate(url as Href);
  }, [response]);
}
