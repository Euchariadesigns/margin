/**
 * Turns the levels in prompts.ts into one ordered list:
 * prompt 1, prompt 2, prompt 3... each tagged with its level and thinking time.
 * Edit the prompts in prompts.ts, not here.
 */
import { levels, type Prompt } from './prompts';

export type OrderedPrompt = Prompt & {
  /** 0 for the first prompt, 1 for the second, and so on. */
  position: number;
  levelName: string;
  thinkingMinutes: number;
};

export const promptOrder: OrderedPrompt[] = levels
  .flatMap((level) =>
    level.prompts.map((prompt) => ({
      ...prompt,
      levelName: level.name,
      thinkingMinutes: level.thinkingMinutes,
    })),
  )
  .map((prompt, position) => ({ ...prompt, position }));

// Safety check while developing: catch two prompts sharing an id,
// which would confuse which prompts were completed.
if (__DEV__) {
  const seen = new Set<string>();
  for (const prompt of promptOrder) {
    if (seen.has(prompt.id)) {
      throw new Error(`prompts.ts: the id '${prompt.id}' is used twice. Each prompt needs its own id.`);
    }
    seen.add(prompt.id);
  }
}
