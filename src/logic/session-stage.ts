/**
 * Works out which stage a session is in, from the saved times.
 * Because it's always calculated from "when thinking started", it stays
 * correct no matter how long the user was away from the app.
 */
import type { ActiveSession } from '../data/active-session';

export type SessionStage =
  /** The thinking timer is counting down. */
  | { stage: 'thinking'; remainingMs: number; endsAt: Date }
  /** Thinking time is over; waiting for "Start writing". */
  | { stage: 'timeUp' }
  /** Writing in the notebook. No timer. */
  | { stage: 'writing' };

/** When the thinking timer ends. */
export function thinkingEndsAt(active: Pick<ActiveSession, 'thinkingStartedAt' | 'thinkingMinutes'>): Date {
  return new Date(active.thinkingStartedAt.getTime() + active.thinkingMinutes * 60 * 1000);
}

export function getSessionStage(active: ActiveSession, now: Date): SessionStage {
  if (active.writingStartedAt) return { stage: 'writing' };

  const endsAt = thinkingEndsAt(active);
  const remainingMs = endsAt.getTime() - now.getTime();
  if (remainingMs > 0) return { stage: 'thinking', remainingMs, endsAt };

  return { stage: 'timeUp' };
}

/** Countdown text: "29:41", or "1:05:00" for an hour or more. */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${ss}`;
  return `${minutes}:${ss}`;
}
