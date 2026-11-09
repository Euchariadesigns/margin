import { describe, expect, it, jest } from '@jest/globals';

import { planReminderTimes } from '../reminders';

// The planning rule doesn't send alerts, so replace the alert module.
// (Jest applies this before the imports above run.)
jest.mock('@/lib/notifications', () => ({}));

const at830 = { hour: 8, minute: 30 };

describe('planReminderTimes', () => {
  it('includes today if the time is still ahead and they haven’t practiced', () => {
    const times = planReminderTimes(new Date(2026, 10, 10, 7, 0), at830, false);
    expect(times).toHaveLength(7);
    expect(times[0]).toEqual(new Date(2026, 10, 10, 8, 30));
    expect(times[6]).toEqual(new Date(2026, 10, 16, 8, 30));
  });

  it('starts tomorrow if they already practiced today', () => {
    const times = planReminderTimes(new Date(2026, 10, 10, 7, 0), at830, true);
    expect(times[0]).toEqual(new Date(2026, 10, 11, 8, 30));
    expect(times).toHaveLength(7);
  });

  it('starts tomorrow if today’s time has passed', () => {
    const times = planReminderTimes(new Date(2026, 10, 10, 9, 0), at830, false);
    expect(times[0]).toEqual(new Date(2026, 10, 11, 8, 30));
  });

  it('crosses into the next month correctly', () => {
    const times = planReminderTimes(new Date(2026, 10, 29, 9, 0), at830, false, 3);
    expect(times).toEqual([
      new Date(2026, 10, 30, 8, 30),
      new Date(2026, 11, 1, 8, 30),
      new Date(2026, 11, 2, 8, 30),
    ]);
  });
});
