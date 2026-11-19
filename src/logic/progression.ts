/**
 * PROGRESSION: which prompt the user sees today.
 *
 * The rules:
 * 1. One session per day. If the user already completed a session today,
 *    they're done; the next prompt appears after midnight (phone time).
 * 2. Otherwise, they get the prompt that comes after the last one they
 *    completed. Missed days don't skip anything: they simply continue.
 *    A brand-new user starts with the first prompt.
 * 3. If they've completed the last prompt in the list, they see a
 *    "new prompts coming soon" message until we top up the list.
 *    Because new prompts are added at the end, they'll pick up from there.
 *
 * This file only decides; it doesn't show anything or save anything.
 */
import type { OrderedPrompt } from '../content/prompt-order';

/** The bits of a saved session that progression needs. */
export type CompletedSessionSummary = {
  promptId: string;
  promptText: string;
  /** The phone's calendar day it was completed, e.g. '2026-11-09'. */
  day: string;
};

export type TodayState =
  /**
   * Today's prompt is waiting. `dayNumber` counts the days they've
   * practiced (today included), so missed days never make it jump:
   * shown as "Day 1", "Day 2"...
   */
  | { kind: 'ready'; prompt: OrderedPrompt; dayNumber: number }
  /**
   * Already completed a session today. `next` is tomorrow's prompt (for
   * its hint), or null if there are no more.
   */
  | { kind: 'doneForToday'; completedPromptText: string; next: OrderedPrompt | null }
  /** Completed every prompt we have. Waiting for a top-up. */
  | { kind: 'allDone' };

/**
 * @param prompts  All prompts, in order.
 * @param history  Completed sessions, NEWEST FIRST.
 * @param today    Today's calendar day on the phone, e.g. '2026-11-09'.
 */
export function getTodayState(
  prompts: OrderedPrompt[],
  history: CompletedSessionSummary[],
  today: string,
): TodayState {
  const latest = history[0];

  // Rule 1: already done today.
  if (latest && latest.day === today) {
    return {
      kind: 'doneForToday',
      completedPromptText: latest.promptText,
      next: findNextPrompt(prompts, history) ?? null,
    };
  }

  const next = findNextPrompt(prompts, history);
  // One session per day, so the number of saved sessions is the number
  // of days practiced so far.
  return next
    ? { kind: 'ready', prompt: next, dayNumber: history.length + 1 }
    : { kind: 'allDone' };
}

function findNextPrompt(
  prompts: OrderedPrompt[],
  history: CompletedSessionSummary[],
): OrderedPrompt | undefined {
  const latest = history[0];

  // Brand-new user.
  if (!latest) return prompts[0];

  // Rule 2: the prompt right after the last one completed.
  const lastPosition = prompts.findIndex((p) => p.id === latest.promptId);
  if (lastPosition !== -1) return prompts[lastPosition + 1];

  // Safety net: the last completed prompt was removed from the list.
  // Give the first prompt they haven't completed yet.
  const done = new Set(history.map((s) => s.promptId));
  return prompts.find((p) => !done.has(p.id));
}
