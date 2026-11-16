import { describe, expect, test } from '@jest/globals';

import { introText } from '@/content/intro';
import {
  darkness,
  MS_PER_WORD,
  SOFT_EDGE_WORDS,
  splitWords,
  wordDuration,
} from '@/logic/reading-reveal';

describe('reading reveal', () => {
  test('splits into words, keeping the text exactly', () => {
    const { words } = splitWords(introText);
    expect(words.map((w) => w.text).join('')).toBe(introText.map((p) => p.text).join(''));
  });

  test('no word is only a space', () => {
    const { words } = splitWords(introText);
    expect(words.every((w) => w.text.trim().length > 0)).toBe(true);
  });

  test('the whole note starts grey, like the Figma start frame', () => {
    const { words, startsRead } = splitWords(introText);
    expect(startsRead).toBe(0);
    expect(words.some((w) => w.accent)).toBe(false);
  });

  test('pieces marked startsRead start out read', () => {
    const { words, startsRead } = splitWords([
      { text: 'Read already, ', startsRead: true },
      { text: 'not yet.' },
    ]);
    expect(startsRead).toBe(2);
    expect(words.map((w) => w.text)).toEqual(['Read ', 'already, ', 'not ', 'yet.']);
  });

  test('splits the note into its four paragraphs', () => {
    const { words } = splitWords(introText);
    expect(words[0].paragraph).toBe(0);
    expect(words[words.length - 1].paragraph).toBe(3);
    const firstOfSecond = words.find((w) => w.paragraph === 1);
    expect(firstOfSecond?.text).toBe('I ');
  });

  test('lingers a little at commas and longer at full stops', () => {
    expect(wordDuration('think ')).toBe(MS_PER_WORD);
    expect(wordDuration('through, ')).toBeGreaterThan(MS_PER_WORD);
    expect(wordDuration('down. ')).toBeGreaterThan(wordDuration('through, '));
    expect(wordDuration('better? ')).toBe(wordDuration('down. '));
    expect(wordDuration('own.\n\n')).toBeGreaterThan(wordDuration('down. '));
  });

  test('read words are dark, the edge fades softly, the rest is grey', () => {
    expect(darkness(3, 10)).toBe(1);
    expect(darkness(9, 10)).toBe(1);
    expect(darkness(10, 10)).toBeLessThan(1);
    expect(darkness(10, 10)).toBeGreaterThan(darkness(11, 10));
    expect(darkness(11, 10)).toBeGreaterThan(darkness(12, 10));
    expect(darkness(10 + SOFT_EDGE_WORDS, 10)).toBe(0);
    expect(darkness(30, 10)).toBe(0);
  });

  test('the edge moves smoothly, not in jumps', () => {
    // Halfway between two words, a word is between its two states.
    const before = darkness(12, 10);
    const between = darkness(12, 10.5);
    const after = darkness(12, 11);
    expect(between).toBeGreaterThan(before);
    expect(between).toBeLessThan(after);
  });
});
