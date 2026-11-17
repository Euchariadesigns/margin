/**
 * The time-up chord, web version.
 *
 * Browsers (Safari especially) only let a page play a sound that was first
 * started by a tap. The chord plays when the timer ends, with no tap, so
 * it would be blocked. So on their first tap anywhere in Margin (like
 * "Get started" or "Start"), the chord is played silently for a moment,
 * which unlocks it for later.
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let player: AudioPlayer | null = null;
let listening = false;

function chord(): AudioPlayer {
  player ??= createAudioPlayer(require('@/assets/sounds/time-up.m4a'));
  return player;
}

function unlock() {
  document.removeEventListener('touchend', unlock, true);
  document.removeEventListener('click', unlock, true);
  const p = chord();
  p.muted = true;
  p.play();
  setTimeout(() => {
    p.pause();
    p.seekTo(0);
    p.muted = false;
  }, 60);
}

/** Call once when the app starts. */
export function prepareTimeUpSound(): void {
  chord();
  if (listening || typeof document === 'undefined') return;
  listening = true;
  document.addEventListener('touchend', unlock, true);
  document.addEventListener('click', unlock, true);
}

export function playTimeUpSound(): void {
  const p = chord();
  p.muted = false;
  p.seekTo(0);
  p.play();
}
