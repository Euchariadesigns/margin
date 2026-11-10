/**
 * Runs the intro's reading animation (rules in reading-reveal.ts).
 * Returns the words and how many have turned dark so far.
 *
 * It plays even with the phone's "Reduce Motion" setting on: nothing
 * moves, the words only change colour.
 */
import { useEffect, useMemo, useState } from 'react';

import type { IntroPiece } from '@/content/intro';
import { splitWords, START_DELAY_MS, wordDuration } from '@/logic/reading-reveal';

export function useReadingReveal(pieces: IntroPiece[]) {
  const { words, startsRead } = useMemo(() => splitWords(pieces), [pieces]);
  const [read, setRead] = useState(startsRead);

  useEffect(() => {
    let current = startsRead;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      current++;
      setRead(current);
      if (current < words.length) timer = setTimeout(step, wordDuration(words[current - 1].text));
    };
    timer = setTimeout(step, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [words, startsRead]);

  return { words, read };
}
