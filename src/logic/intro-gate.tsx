/**
 * Remembers whether the welcome intro has been seen, so the app can show
 * it only on the very first open. The root layout uses `introSeen` to
 * decide which screens are available; the intro's "Get started" button calls
 * `finishIntro`.
 */
import { useSQLiteContext } from 'expo-sqlite';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { hasSeenIntro, markIntroSeen, resetIntro } from '@/data/settings';

type IntroGate = {
  /** null while we're still checking. */
  introSeen: boolean | null;
  finishIntro: () => Promise<void>;
  /** TESTING ONLY: show the intro again. */
  replayIntro: () => Promise<void>;
};

const IntroGateContext = createContext<IntroGate | null>(null);

export function IntroGateProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [introSeen, setIntroSeen] = useState<boolean | null>(null);

  useEffect(() => {
    hasSeenIntro(db).then(setIntroSeen);
  }, [db]);

  const finishIntro = useCallback(async () => {
    await markIntroSeen(db);
    setIntroSeen(true);
  }, [db]);

  const replayIntro = useCallback(async () => {
    await resetIntro(db);
    setIntroSeen(false);
  }, [db]);

  return (
    <IntroGateContext value={{ introSeen, finishIntro, replayIntro }}>{children}</IntroGateContext>
  );
}

export function useIntroGate(): IntroGate {
  const gate = use(IntroGateContext);
  if (!gate) throw new Error('useIntroGate must be used inside IntroGateProvider');
  return gate;
}
