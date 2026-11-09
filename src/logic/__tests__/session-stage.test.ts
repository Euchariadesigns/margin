import { describe, expect, it } from '@jest/globals';

import type { ActiveSession } from '@/data/active-session';

import { formatCountdown, getSessionStage } from '../session-stage';

const start = new Date('2026-11-10T09:00:00Z');
const minutesAfterStart = (m: number) => new Date(start.getTime() + m * 60 * 1000);

const active = (writingStartedAt: Date | null = null): ActiveSession => ({
  promptId: 'p001',
  promptText: 'Q',
  thinkingMinutes: 30,
  thinkingStartedAt: start,
  writingStartedAt,
});

describe('getSessionStage', () => {
  it('is thinking during the timer, with the time left', () => {
    const stage = getSessionStage(active(), minutesAfterStart(10));
    expect(stage).toEqual({
      stage: 'thinking',
      remainingMs: 20 * 60 * 1000,
      endsAt: minutesAfterStart(30),
    });
  });

  it('is time-up exactly when the timer ends', () => {
    expect(getSessionStage(active(), minutesAfterStart(30)).stage).toBe('timeUp');
  });

  it('is still time-up hours later, if the user was away', () => {
    expect(getSessionStage(active(), minutesAfterStart(300)).stage).toBe('timeUp');
  });

  it('is writing once "Start writing" was tapped', () => {
    expect(getSessionStage(active(minutesAfterStart(31)), minutesAfterStart(90)).stage).toBe(
      'writing',
    );
  });
});

describe('formatCountdown', () => {
  it('shows minutes and seconds', () => {
    expect(formatCountdown(29 * 60 * 1000 + 41 * 1000)).toBe('29:41');
  });

  it('rounds partial seconds up, so it never shows 0:00 too early', () => {
    expect(formatCountdown(400)).toBe('0:01');
  });

  it('shows hours for long timers', () => {
    expect(formatCountdown(65 * 60 * 1000)).toBe('1:05:00');
  });

  it('never goes below zero', () => {
    expect(formatCountdown(-5000)).toBe('0:00');
  });
});
