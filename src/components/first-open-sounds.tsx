/**
 * The two sounds on Margin's very first open (never again after that):
 * - a few soft piano notes while the notebook bounces (calm, like music
 *   for quiet writing);
 * - a paper tear as the launch screen fades to reveal the intro.
 *
 * They follow the phone's silent switch (no sound when it's on silent)
 * and play alongside any music without pausing it.
 *
 * To change a sound, replace the file in assets/sounds/ (see CREDITS.txt).
 */
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect } from 'react';

setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});

export function FirstOpenSounds({ revealing }: { revealing: boolean }) {
  const piano = useAudioPlayer(require('@/assets/sounds/launch-piano.m4a'));
  const tear = useAudioPlayer(require('@/assets/sounds/intro-tear.m4a'));
  const pianoLoaded = useAudioPlayerStatus(piano).isLoaded;
  const tearLoaded = useAudioPlayerStatus(tear).isLoaded;

  // The piano plays with the launch screen (skipped if it loads too late).
  useEffect(() => {
    if (pianoLoaded && !revealing) piano.play();
  }, [piano, pianoLoaded, revealing]);

  // The tear plays as the launch screen starts to fade.
  useEffect(() => {
    if (tearLoaded && revealing) tear.play();
  }, [tear, tearLoaded, revealing]);

  return null;
}
