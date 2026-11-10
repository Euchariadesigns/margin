/**
 * Runs the intro's reading animation (rules in reading-reveal.ts).
 * Returns the words and how many have turned dark so far.
 */
import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import type { IntroPiece } from '@/content/intro';
import { splitWords, START_DELAY_MS, wordDuration } from '@/logic/reading-reveal';

export function useReadingReveal(pieces: IntroPiece[]) {
  const reduceMotion = useReducedMotion();
  const { words, startsRead } = useMemo(() => splitWords(pieces), [pieces]);
  const [read, setRead] = useState(startsRead);

  useEffect(() => {
    if (reduceMotion) return;
    let current = startsRead;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      current++;
      setRead(current);
      if (current < words.length) timer = setTimeout(step, wordDuration(words[current - 1].text));
    };
    timer = setTimeout(step, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [reduceMotion, words, startsRead]);

  // With Reduce Motion on, everything is dark straight away.
  return { words, read: reduceMotion ? words.length : read };
}
