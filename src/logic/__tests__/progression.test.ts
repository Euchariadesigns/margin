import { describe, expect, it } from '@jest/globals';

import type { OrderedPrompt } from '@/content/prompt-order';

import { getTodayState, type CompletedSessionSummary } from '../progression';

const prompt = (id: string, position: number): OrderedPrompt => ({
  id,
  text: `Q ${id}`,
  position,
  levelName: 'Level',
  thinkingMinutes: 30,
});
const session = (promptId: string, day: string): CompletedSessionSummary => ({
  promptId,
  promptText: `Q ${promptId}`,
  day,
});

const prompts = [prompt('p001', 0), prompt('p002', 1), prompt('p003', 2)];
const today = '2026-11-10';

function readyPromptId(state: ReturnType<typeof getTodayState>) {
  return state.kind === 'ready' ? state.prompt.id : state.kind;
}

describe('getTodayState', () => {
  it('gives a new user the first prompt', () => {
    expect(readyPromptId(getTodayState(prompts, [], today))).toBe('p001');
  });

  it('gives the next prompt the day after a session', () => {
    expect(readyPromptId(getTodayState(prompts, [session('p001', '2026-11-09')], today))).toBe(
      'p002',
    );
  });

  it('says done for today after completing a session today', () => {
    const history = [session('p002', today), session('p001', '2026-11-09')];
    expect(getTodayState(prompts, history, today).kind).toBe('doneForToday');
  });

  it('knows tomorrow’s prompt once today is done (for its hint)', () => {
    const state = getTodayState(prompts, [session('p001', today)], today);
    expect(state.kind === 'doneForToday' && state.next?.id).toBe('p002');
    const last = getTodayState(prompts, [session('p003', today)], today);
    expect(last.kind === 'doneForToday' && last.next).toBeNull();
  });

  it('continues without skipping after missed days', () => {
    expect(readyPromptId(getTodayState(prompts, [session('p001', '2026-11-01')], today))).toBe(
      'p002',
    );
  });

  it('says all done after the last prompt, on a later day', () => {
    const history = [session('p003', '2026-11-09'), session('p002', '2026-11-08')];
    expect(getTodayState(prompts, history, today).kind).toBe('allDone');
  });

  it('says done for today (not all done) on the day the last prompt is finished', () => {
    expect(getTodayState(prompts, [session('p003', today)], today).kind).toBe('doneForToday');
  });

  it('picks up new prompts after a top-up', () => {
    const toppedUp = [...prompts, prompt('p004', 3)];
    expect(readyPromptId(getTodayState(toppedUp, [session('p003', '2026-11-09')], today))).toBe(
      'p004',
    );
  });

  it('falls back to the first unfinished prompt if the last one was removed', () => {
    const history = [session('pRemoved', '2026-11-09'), session('p001', '2026-11-08')];
    expect(readyPromptId(getTodayState(prompts, history, today))).toBe('p002');
  });

  it('counts days practiced, not calendar days, for the day number', () => {
    expect(getTodayState(prompts, [], today)).toMatchObject({ dayNumber: 1 });
    // Practiced once, then skipped a week: still Day 2.
    expect(getTodayState(prompts, [session('p001', '2026-11-01')], today)).toMatchObject({
      dayNumber: 2,
    });
  });
});
