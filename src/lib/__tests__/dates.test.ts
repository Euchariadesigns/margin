import { describe, expect, it } from '@jest/globals';

import { localDayKey, msUntilNextMidnight } from '../dates';

describe('localDayKey', () => {
  it('formats the phone’s calendar day with leading zeros', () => {
    expect(localDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('msUntilNextMidnight', () => {
  it('counts down to the next midnight', () => {
    expect(msUntilNextMidnight(new Date(2026, 0, 5, 23, 0, 0))).toBe(60 * 60 * 1000);
  });
});
