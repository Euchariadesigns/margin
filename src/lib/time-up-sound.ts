/**
 * The soft chord when thinking time is over (while they're on the screen).
 * One player for the whole app, made when the app starts, so it's ready.
 * (The web version, time-up-sound.web.ts, also has to "unlock" it.)
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let player: AudioPlayer | null = null;

function chord(): AudioPlayer {
  player ??= createAudioPlayer(require('@/assets/sounds/time-up.m4a'));
  return player;
}

/** Call once when the app starts. */
export function prepareTimeUpSound(): void {
  chord();
}

export function playTimeUpSound(): void {
  const p = chord();
  p.seekTo(0);
  p.play();
}
