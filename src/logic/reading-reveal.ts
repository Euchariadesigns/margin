/**
 * The intro's reading animation: words start grey and turn dark, at a
 * calm reading pace, so the dark part drifts along with their eyes.
 *
 * - The first words (marked `startsRead`) are dark from the start.
 * - A pause before it begins, so their eyes can land on the text.
 * - It lingers at commas and full stops, like reading aloud.
 * - The edge is soft: the next few words are already partly dark, fading
 *   out to grey, and the whole edge glides forward on a gentle spring
 *   (no bounce) instead of stepping word by word.
 * - It plays even with "Reduce Motion" on: nothing moves, only colour changes.
 *
 * These are the rules; use-reading-reveal.ts runs them on screen.
 */
import type { IntroPiece } from '@/content/intro';

export type Word = { text: string; accent: boolean };

/** About 140 words a minute: slower than reading, so it never rushes them. */
export const MS_PER_WORD = 420;
export const START_DELAY_MS = 1200;
const COMMA_PAUSE_MS = 220;
const SENTENCE_PAUSE_MS = 520;

/** How many words ahead of the edge fade from dark to grey. */
export const SOFT_EDGE_WORDS = 4;

/** The spring the edge glides on: smooth, settles without bouncing. */
export const EDGE_SPRING = { duration: 1100, dampingRatio: 1 } as const;

/** Splits the intro into words (each keeps its trailing space). */
export function splitWords(pieces: IntroPiece[]): { words: Word[]; startsRead: number } {
  const words: Word[] = [];
  let startsRead = 0;
  for (const piece of pieces) {
    for (const text of piece.text.match(/\S+\s*|\s+/g) ?? []) {
      // A lone space (e.g. after "Margin") joins the word before it.
      if (!text.trim() && words.length > 0) {
        words[words.length - 1].text += text;
        continue;
      }
      words.push({ text, accent: !!piece.accent });
      if (piece.startsRead) startsRead++;
    }
  }
  return { words, startsRead };
}

/** How long to stay on a word before the edge moves to the next. */
export function wordDuration(word: string): number {
  const end = word.trimEnd().slice(-1);
  if (end !== '' && '.?!:'.includes(end)) return MS_PER_WORD + SENTENCE_PAUSE_MS;
  if (end === ',' || end === ';') return MS_PER_WORD + COMMA_PAUSE_MS;
  return MS_PER_WORD;
}

/**
 * How dark word `index` is (0 = grey, 1 = dark) when the edge is at
 * `progress` (a word count, can be in between while it glides).
 */
export function darkness(index: number, progress: number): number {
  'worklet';
  const t = (progress - index + SOFT_EDGE_WORDS) / (SOFT_EDGE_WORDS + 1);
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x); // smoothstep: eases in and out of the edge
}
