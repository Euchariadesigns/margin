/**
 * The opening sounds on the website (piano, then paper tear).
 *
 * Browsers only play sound that a tap started, so on a first visit the
 * launch screen waits for "Tap to open". Inside that tap the piano starts
 * and the tear is quietly unlocked, so it may play a moment later as the
 * intro appears. (The phone app uses FirstOpenSounds instead.)
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let piano: AudioPlayer | null = null;
let tear: AudioPlayer | null = null;

/** Start loading both sounds, so they're ready by the time of the tap. */
export function loadOpeningSounds(): void {
  piano ??= createAudioPlayer(require('@/assets/sounds/launch-piano.m4a'));
  tear ??= createAudioPlayer(require('@/assets/sounds/intro-tear.m4a'));
}

/** Call inside the "Tap to open" tap: plays the piano and unlocks the tear. */
export function startOpeningSounds(): void {
  loadOpeningSounds();
  piano?.play();
  const t = tear;
  if (!t) return;
  t.muted = true;
  t.play();
  setTimeout(() => {
    t.pause();
    t.seekTo(0);
    t.muted = false;
  }, 60);
}

/** The paper tear, as the launch screen fades to the intro. */
export function playTear(): void {
  if (!tear) return;
  tear.muted = false;
  tear.seekTo(0);
  tear.play();
}
