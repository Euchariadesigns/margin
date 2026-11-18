/**
 * Everything the Practice screen needs: today's prompt (progression),
 * the session in progress and its stage, a ticking countdown, and the
 * actions (start thinking, start writing, stop, save).
 *
 * Stays up to date when the screen is opened, when the user comes back
 * to the app, every second while the timer runs, and at midnight.
 */
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { promptOrder, type OrderedPrompt } from '@/content/prompt-order';
import {
  clearActiveSession,
  completeActiveSession,
  getActiveSession,
  markWritingStarted,
  startActiveSession,
  type ActiveSession,
} from '@/data/active-session';
import { deleteAllPhotos, deletePhoto, keepPhoto } from '@/data/photos';
import { countSessions, deleteAllSessions, listSessions, type SavedSession } from '@/data/sessions';
import {
  getReminderTime,
  getThinkingMinutes,
  hasOfferedReminder,
  resetReminderSettings,
  type ReminderTime,
} from '@/data/settings';
import { localDayKey, msUntilNextMidnight } from '@/lib/dates';
import {
  cancelThinkingDoneAlert,
  ensureNotificationPermission,
  scheduleThinkingDoneAlert,
  scheduleWeeklyRecap,
} from '@/lib/notifications';

import { getTodayState, type TodayState } from './progression';
import { syncReminders } from './reminders';
import { getSessionStage, thinkingEndsAt } from './session-stage';
import { groupByWeek, nextWeeklyRecap } from './weeks';

/**
 * `latest` is the most recent saved note (for "Gap closed").
 * `thinkingMinutes` is the timer length chosen in Settings.
 * `reminder` is the daily reminder time, or null when it's off.
 */
type Loaded = {
  today: TodayState;
  active: ActiveSession | null;
  latest: SavedSession | null;
  thinkingMinutes: number;
  reminder: ReminderTime | null;
};

export function usePractice() {
  const db = useSQLiteContext();
  const [loaded, setLoaded] = useState<Loaded | null>(null); // null while loading
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(async () => {
    const [history, active, thinkingMinutes, reminder] = await Promise.all([
      listSessions(db),
      getActiveSession(db),
      getThinkingMinutes(db),
      getReminderTime(db),
    ]);
    setLoaded({
      today: getTodayState(promptOrder, history, localDayKey()),
      active,
      latest: history[0] ?? null,
      thinkingMinutes,
      reminder,
    });
    setNow(new Date());

    // Keep Monday's "Your week in Margin" alert up to date.
    const recap = nextWeeklyRecap(new Date());
    const week = groupByWeek(history).find((w) => w.weekStart === recap.coversWeekStart);
    scheduleWeeklyRecap(recap.at, week?.pageCount ?? 0);

    // Keep the daily reminders up to date (e.g. skip today once practiced).
    syncReminders(db);
  }, [db]);

  // When the screen is opened.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // When the user comes back to the app from somewhere else.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  // At midnight, if the app happens to be open.
  useEffect(() => {
    const timer = setTimeout(refresh, msUntilNextMidnight() + 1000);
    return () => clearTimeout(timer);
  }, [loaded, refresh]);

  const stage = loaded?.active ? getSessionStage(loaded.active, now) : null;

  // Tick every second while the thinking timer runs.
  const isThinking = stage?.stage === 'thinking';
  useEffect(() => {
    if (!isThinking) return;
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, [isThinking]);

  const actions = {
    startThinking: async (prompt: OrderedPrompt) => {
      // Ask for alert permission first (only the first time), so the
      // permission pop-up doesn't eat into the thinking time.
      const alertsAllowed = await ensureNotificationPermission();

      const startedAt = new Date();
      const thinkingMinutes = await getThinkingMinutes(db);
      await startActiveSession(db, {
        promptId: prompt.id,
        promptText: prompt.text,
        thinkingMinutes,
        now: startedAt,
      });
      if (alertsAllowed) {
        await scheduleThinkingDoneAlert(
          thinkingEndsAt({ thinkingStartedAt: startedAt, thinkingMinutes }),
        );
      }
      await refresh();
    },
    startWriting: async () => {
      await markWritingStarted(db);
      await refresh();
    },
    stopSession: async () => {
      await cancelThinkingDoneAlert();
      await clearActiveSession(db);
      await refresh();
    },
    /**
     * Saves the session. Pass the just-taken photo, or null if there's none.
     * Returns a suggested reminder time if this was the user's first session
     * and we haven't offered a reminder yet; otherwise null.
     */
    saveSession: async (tempPhotoUri: string | null): Promise<ReminderTime | null> => {
      if (!loaded?.active) return null;
      const startedAt = loaded.active.thinkingStartedAt;
      await cancelThinkingDoneAlert();
      // Move the photo into Margin's private pages folder first...
      const photoName = tempPhotoUri ? keepPhoto(tempPhotoUri) : null;
      try {
        await completeActiveSession(db, loaded.active, photoName);
      } catch (error) {
        // ...and remove it again if the session couldn't be saved.
        if (photoName) deletePhoto(photoName);
        throw error;
      }
      await refresh();

      const isFirstSession = (await countSessions(db)) === 1;
      if (isFirstSession && !(await hasOfferedReminder(db))) {
        return { hour: startedAt.getHours(), minute: startedAt.getMinutes() };
      }
      return null;
    },
    /**
     * TESTING ONLY (the button only shows while developing): forgets every
     * saved page and the reminder choice, so Practice starts again from
     * Day 1, as for a new user.
     */
    startOverForTesting: async () => {
      await deleteAllSessions(db);
      deleteAllPhotos();
      await resetReminderSettings(db);
      await refresh();
    },
  };

  return {
    loading: loaded === null,
    today: loaded?.today ?? null,
    active: loaded?.active ?? null,
    latest: loaded?.latest ?? null,
    thinkingMinutes: loaded?.thinkingMinutes ?? null,
    reminder: loaded?.reminder ?? null,
    stage,
    actions,
  };
}
