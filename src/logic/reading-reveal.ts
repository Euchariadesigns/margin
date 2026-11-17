/**
 * The intro's reading animation: words start grey and turn dark, at a
 * calm reading pace, so the dark part drifts along with their eyes.
 *
 * - Everything starts grey (words marked `startsRead` would start dark).
 * - A pause before it begins, so their eyes can land on the text.
 * - It lingers very briefly at commas and full stops, like a breath.
 * - The edge is soft but clear: the next couple of words are partly dark,
 *   and the edge glides forward on a spring (no bounce) instead of
 *   stepping word by word.
 * - It plays even with "Reduce Motion" on: nothing moves, only colour changes.
 *
 * These are the rules; use-reading-reveal.ts runs them on screen.
 */
import type { IntroPiece } from '@/content/intro';

/** One word. `paragraph` counts from 0; a blank line starts the next one. */
export type Word = { text: string; accent: boolean; paragraph: number };

/**
 * A brisk reading pace: the whole note turns dark in about 17 seconds.
 * (54 felt really slow, 15 too fast, 25 too long once the card scrolls:
 * people won't wait that long on an intro.)
 */
export const MS_PER_WORD = 80;
/** Long enough to see it all grey first, so the change is noticed. */
export const START_DELAY_MS = 900;
const COMMA_PAUSE_MS = 60;
const SENTENCE_PAUSE_MS = 160;
/** A slightly longer breath at the end of a paragraph. */
const PARAGRAPH_PAUSE_MS = 300;

/**
 * How many words ahead of the edge fade from dark to grey. Small enough
 * that the edge is clearly visible, big enough that it isn't harsh.
 */
export const SOFT_EDGE_WORDS = 3;

/** The spring the edge glides on: smooth, settles without bouncing. */
export const EDGE_SPRING = { duration: 450, dampingRatio: 1 } as const;

/** Splits the intro into words (each keeps its trailing space). */
export function splitWords(pieces: IntroPiece[]): { words: Word[]; startsRead: number } {
  const words: Word[] = [];
  let startsRead = 0;
  let paragraph = 0;
  for (const piece of pieces) {
    for (const text of piece.text.match(/\S+\s*|\s+/g) ?? []) {
      // A lone space (e.g. after "Margin") joins the word before it.
      if (!text.trim() && words.length > 0) {
        words[words.length - 1].text += text;
      } else {
        words.push({ text, accent: !!piece.accent, paragraph });
        if (piece.startsRead) startsRead++;
      }
      // A blank line after this word: the next word starts a new paragraph.
      if (/\n\s*\n/.test(text)) paragraph++;
    }
  }
  return { words, startsRead };
}

/** How long to stay on a word before the edge moves to the next. */
export function wordDuration(word: string): number {
  if (/\n\s*\n/.test(word)) return MS_PER_WORD + PARAGRAPH_PAUSE_MS;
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
