/**
 * Runs the intro's reading animation (rules in reading-reveal.ts).
 *
 * Returns the words, `progress` (where the dark edge is, gliding on a
 * spring, for the animation) and `read` (whole words read so far, for
 * scrolling along on small phones).
 */
import { useEffect, useMemo, useState } from 'react';
import { useSharedValue, withSpring } from 'react-native-reanimated';

import type { IntroPiece } from '@/content/intro';
import { EDGE_SPRING, splitWords, START_DELAY_MS, wordDuration } from '@/logic/reading-reveal';

export function useReadingReveal(pieces: IntroPiece[]) {
  const { words, startsRead } = useMemo(() => splitWords(pieces), [pieces]);
  const [read, setRead] = useState(startsRead);
  const progress = useSharedValue(startsRead);

  useEffect(() => {
    let current = startsRead;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      current++;
      setRead(current);
      progress.value = withSpring(current, EDGE_SPRING);
      if (current < words.length) timer = setTimeout(step, wordDuration(words[current - 1].text));
    };
    timer = setTimeout(step, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [words, startsRead, progress]);

  return { words, progress, read };
}
