/**
 * Lets the question glide from the Practice screen into the session
 * screen, instead of disappearing and reappearing.
 *
 * Practice notes where the question sits on screen when "Start" is
 * tapped; the session screen starts the question there and lets it
 * settle into its new place.
 */
let handoff: { y: number; at: number } | null = null;

/** Only used if the session screen opens within this time. */
const FRESH_MS = 2000;

export function rememberQuestionPosition(y: number): void {
  handoff = { y, at: Date.now() };
}

export function questionStartPosition(): number | null {
  if (!handoff || Date.now() - handoff.at > FRESH_MS) return null;
  return handoff.y;
}
