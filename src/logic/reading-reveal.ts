/**
 * The intro's reading animation: words start grey and turn dark one by one,
 * at about the pace people read, so the dark part moves along with their eyes.
 *
 * - The first words (marked `startsRead`) are dark from the start.
 * - A short pause before it begins, so their eyes can land on the text.
 * - It slows slightly at commas and full stops, like reading aloud.
 * - The newest few words are in between grey and dark, so the edge looks
 *   soft and moving rather than jumping word to word.
 * - It plays even with "Reduce Motion" on: nothing moves, only colour changes.
 *
 * These are the rules; use-reading-reveal.ts runs them on screen.
 */
import type { IntroPiece } from '@/content/intro';

export type Word = { text: string; accent: boolean };

/** About 220 words a minute: an easy, unhurried reading pace. */
export const MS_PER_WORD = 270;
export const START_DELAY_MS = 900;
const COMMA_PAUSE_MS = 120;
const SENTENCE_PAUSE_MS = 320;

/** How dark the words just past the edge are (1 = fully dark, 0 = grey). */
export const EDGE = [0.6, 0.35, 0.15];

/** Splits the intro into words (each keeps its trailing space). */
export function splitWords(pieces: IntroPiece[]): { words: Word[]; startsRead: number } {
  const words: Word[] = [];
  let startsRead = 0;
  for (const piece of pieces) {
    for (const text of piece.text.match(/\S+\s*|\s+/g) ?? []) {
      words.push({ text, accent: !!piece.accent });
      if (piece.startsRead) startsRead++;
    }
  }
  return { words, startsRead };
}

/** How long to stay on a word before the next one turns dark. */
export function wordDuration(word: string): number {
  const end = word.trimEnd().slice(-1);
  if ('.?!:'.includes(end) && end !== '') return MS_PER_WORD + SENTENCE_PAUSE_MS;
  if (end === ',' || end === ';') return MS_PER_WORD + COMMA_PAUSE_MS;
  return MS_PER_WORD;
}

/** How dark word `index` is when `read` words have turned dark (0..1). */
export function darkness(index: number, read: number): number {
  if (index < read) return 1;
  return EDGE[index - read] ?? 0;
}

/** Mixes two #RRGGBB colours: amount 0 gives `from`, 1 gives `to`. */
export function mix(from: string, to: string, amount: number): string {
  const a = parseInt(from.slice(1), 16);
  const b = parseInt(to.slice(1), 16);
  const channel = (shift: number) => {
    const x = (a >> shift) & 255;
    const y = (b >> shift) & 255;
    return Math.round(x + (y - x) * amount);
  };
  const hex = (channel(16) << 16) | (channel(8) << 8) | channel(0);
  return `#${hex.toString(16).padStart(6, '0').toUpperCase()}`;
}
