/**
 * App-wide switches.
 */

/**
 * While developing, use a short thinking timer (in minutes) so the whole
 * session flow can be tested quickly. Set to null to test with the real
 * time from prompts.ts. The released app always uses the real time.
 */
export const DEV_THINKING_MINUTES: number | null = __DEV__ ? 1 : null;
