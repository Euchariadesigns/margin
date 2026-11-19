/**
 * "Set a reminder", from "Gap closed" when they haven't set one.
 *
 * - Where reminders work: the reminder offer, with the time starting at
 *   when they practised today.
 * - On an iPhone in a browser tab (or inside an app like Instagram),
 *   reminders only work from the Home Screen, so: how to add Margin there.
 */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { HomeScreenOffer } from '@/components/home-screen-offer';
import { ReminderOffer } from '@/components/reminder-offer';
import type { ReminderTime } from '@/data/settings';
import { listSessions } from '@/data/sessions';
import { homeScreenOffer } from '@/lib/carry';
import { REMINDERS_AVAILABLE } from '@/lib/notifications';

const FALLBACK: ReminderTime = { hour: 8, minute: 0 };

export default function ReminderScreen() {
  const db = useSQLiteContext();
  const [suggested, setSuggested] = useState<ReminderTime | null>(null);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  useEffect(() => {
    listSessions(db).then(
      ([latest]) => {
        const at = latest ? new Date(latest.completedAt) : null;
        setSuggested(
          at && !Number.isNaN(at.getTime())
            ? { hour: at.getHours(), minute: at.getMinutes() }
            : FALLBACK,
        );
      },
      () => setSuggested(FALLBACK),
    );
  }, [db]);

  const offer = REMINDERS_AVAILABLE ? null : homeScreenOffer();
  if (offer) return <HomeScreenOffer offer={offer} onDone={close} />;
  if (!suggested) return null;
  return <ReminderOffer kind="later" suggestedTime={suggested} onDone={close} />;
}
