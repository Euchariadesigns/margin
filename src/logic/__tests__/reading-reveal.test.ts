import { describe, expect, test } from '@jest/globals';

import { introText } from '@/content/intro';
import { darkness, MS_PER_WORD, mix, splitWords, wordDuration } from '@/logic/reading-reveal';

describe('reading reveal', () => {
  test('splits into words, keeping the text exactly', () => {
    const { words } = splitWords(introText);
    expect(words.map((w) => w.text).join('')).toBe(introText.map((p) => p.text).join(''));
  });

  test('the opening words start out read', () => {
    const { words, startsRead } = splitWords(introText);
    const opening = words
      .slice(0, startsRead)
      .map((w) => w.text)
      .join('');
    expect(opening).toBe(introText[0].text);
  });

  test('"Margin" is the accented word', () => {
    const { words } = splitWords(introText);
    expect(words.filter((w) => w.accent).map((w) => w.text)).toEqual(['Margin']);
  });

  test('pauses a little at commas and longer at full stops', () => {
    expect(wordDuration('think ')).toBe(MS_PER_WORD);
    expect(wordDuration('through, ')).toBeGreaterThan(MS_PER_WORD);
    expect(wordDuration('down. ')).toBeGreaterThan(wordDuration('through, '));
    expect(wordDuration('better? ')).toBe(wordDuration('down. '));
  });

  test('read words are dark, the edge fades, the rest is grey', () => {
    expect(darkness(3, 10)).toBe(1);
    expect(darkness(10, 10)).toBeGreaterThan(darkness(11, 10));
    expect(darkness(11, 10)).toBeGreaterThan(0);
    expect(darkness(20, 10)).toBe(0);
  });

  test('mixes colours', () => {
    expect(mix('#8E8E93', '#242424', 0)).toBe('#8E8E93');
    expect(mix('#8E8E93', '#242424', 1)).toBe('#242424');
    expect(mix('#000000', '#FFFFFF', 0.5)).toBe('#808080');
  });
});
