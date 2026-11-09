import { describe, expect, it } from '@jest/globals';

import type { SavedSession } from '@/data/sessions';

import { daysOfWeek, groupByWeek, nextWeeklyRecap, weekRelation, weekStartKey } from '../weeks';

// November 2026: Mon 9, Tue 10, ... Sun 15, Mon 16.
const session = (id: number, day: string, time = '10:00'): SavedSession => ({
  id,
  promptId: `p${id}`,
  promptText: `Q${id}`,
  thinkingMinutes: 5,
  day,
  completedAt: `${day}T${time}:00.000Z`,
  photoUri: null,
});

describe('weekStartKey', () => {
  it('keeps a Monday as the start of its own week', () => {
    expect(weekStartKey('2026-11-09')).toBe('2026-11-09');
  });
  it('puts Sunday in the week that started the Monday before', () => {
    expect(weekStartKey('2026-11-15')).toBe('2026-11-09');
  });
  it('handles weeks that cross into a new year', () => {
    expect(weekStartKey('2027-01-01')).toBe('2026-12-28');
  });
});

describe('daysOfWeek', () => {
  it('lists Monday to Sunday', () => {
    expect(daysOfWeek('2026-11-09')).toEqual([
      '2026-11-09',
      '2026-11-10',
      '2026-11-11',
      '2026-11-12',
      '2026-11-13',
      '2026-11-14',
      '2026-11-15',
    ]);
  });
});

describe('groupByWeek', () => {
  it('groups sessions into Monday–Sunday weeks, newest week first', () => {
    const weeks = groupByWeek([
      session(1, '2026-11-02'),
      session(2, '2026-11-09'),
      session(3, '2026-11-15'),
      session(4, '2026-11-16'),
    ]);
    expect(weeks.map((w) => w.weekStart)).toEqual(['2026-11-16', '2026-11-09', '2026-11-02']);
    expect(weeks[1].pageCount).toBe(2);
    expect(weeks[1].daysPracticed).toEqual(['2026-11-09', '2026-11-15']);
    expect(weeks[1].sessions.map((s) => s.id)).toEqual([3, 2]);
  });
});

describe('weekRelation', () => {
  it('recognises this week, last week and earlier', () => {
    expect(weekRelation('2026-11-09', '2026-11-12')).toBe('thisWeek');
    expect(weekRelation('2026-11-02', '2026-11-12')).toBe('lastWeek');
    expect(weekRelation('2026-10-26', '2026-11-12')).toBe('earlier');
  });
});

describe('nextWeeklyRecap', () => {
  it('goes out next Monday at 9:00, covering the current week', () => {
    const { at, coversWeekStart } = nextWeeklyRecap(new Date(2026, 10, 12, 15, 0)); // Thu
    expect(at).toEqual(new Date(2026, 10, 16, 9, 0));
    expect(coversWeekStart).toBe('2026-11-09');
  });
  it('early on a Monday, goes out that same morning, covering last week', () => {
    const { at, coversWeekStart } = nextWeeklyRecap(new Date(2026, 10, 16, 7, 30));
    expect(at).toEqual(new Date(2026, 10, 16, 9, 0));
    expect(coversWeekStart).toBe('2026-11-09');
  });
  it('later on a Monday, waits for the following Monday', () => {
    const { at, coversWeekStart } = nextWeeklyRecap(new Date(2026, 10, 16, 10, 0));
    expect(at).toEqual(new Date(2026, 10, 23, 9, 0));
    expect(coversWeekStart).toBe('2026-11-16');
  });
  it('on a Sunday evening, goes out the next morning', () => {
    const { at } = nextWeeklyRecap(new Date(2026, 10, 15, 22, 0));
    expect(at).toEqual(new Date(2026, 10, 16, 9, 0));
  });
});
