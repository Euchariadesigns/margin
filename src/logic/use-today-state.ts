/**
 * Gives a screen today's progression state (see progression.ts) and keeps
 * it up to date: when the screen is opened, when the user comes back to
 * the app, and at midnight if the app is open at that moment.
 */
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { promptOrder } from '@/content/prompt-order';
import { listSessions } from '@/data/sessions';
import { localDayKey, msUntilNextMidnight } from '@/lib/dates';

import { getTodayState, type TodayState } from './progression';

export function useTodayState() {
  const db = useSQLiteContext();
  // null while loading
  const [state, setState] = useState<TodayState | null>(null);

  const refresh = useCallback(async () => {
    const history = await listSessions(db);
    setState(getTodayState(promptOrder, history, localDayKey()));
  }, [db]);

  // When this screen is opened.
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
  }, [state, refresh]);

  return { state, refresh };
}
