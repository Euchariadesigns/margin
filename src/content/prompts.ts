/**
 * MARGIN PROMPTS: edit this file to change the prompts.
 *
 * How it works:
 * - Prompts are shown in the order they appear below, top to bottom.
 * - Each completed session moves the user to the next prompt.
 * - Each level has its own thinking time, in minutes.
 *
 * Editing safely:
 * - Change any prompt's text freely: keep it inside the 'quote marks'.
 *   To use an apostrophe, type ’ (curly) or put a \ before it: don\'t
 * - Each prompt has an `id`. Never change or reuse an id once the app is
 *   released: the app uses it to remember which prompts were done.
 *   For a new prompt, pick a new id (for example 'p13').
 * - Keep the commas between items.
 *
 * Launch plan: every level is 30 minutes for the first month.
 * To raise a level's thinking time later, change its `thinkingMinutes`.
 */

export type Prompt = {
  /** Permanent name for this prompt. Never change after release. */
  id: string;
  /** The question shown to the user. */
  text: string;
};

export type Level = {
  /** Short name for the level (for us; may or may not be shown in the app). */
  name: string;
  /** How long the thinking timer runs for prompts in this level. */
  thinkingMinutes: number;
  prompts: Prompt[];
};

export const levels: Level[] = [
  {
    name: 'Your own life',
    thinkingMinutes: 30,
    prompts: [
      {
        id: 'p01',
        text: 'What is one habit you have that you’ve never questioned? Why do you think you do it?',
      },
      {
        id: 'p02',
        text: 'Think of a decision you made this week. What did you weigh, and what did you leave out?',
      },
      {
        id: 'p03',
        text: 'What is something you believed as a child that you no longer believe? What changed your mind?',
      },
      {
        id: 'p04',
        text: 'Pick an everyday object near you. Why is it designed the way it is, and what would you change?',
      },
    ],
  },
  {
    name: 'Other perspectives',
    thinkingMinutes: 30,
    prompts: [
      {
        id: 'p05',
        text: 'Is it ever right to break a promise? Where exactly is the line for you?',
      },
      {
        id: 'p06',
        text: 'Think of someone you disagree with. Make the strongest possible case for their view.',
      },
      {
        id: 'p07',
        text: 'What makes a place feel like home? Could you build that anywhere?',
      },
      {
        id: 'p08',
        text: 'If you could keep only three of your beliefs, which would they be, and why those?',
      },
    ],
  },
  {
    name: 'Bigger questions',
    thinkingMinutes: 30,
    prompts: [
      {
        id: 'p09',
        text: 'How do you know a memory happened the way you remember it?',
      },
      {
        id: 'p10',
        text: 'What do you owe to people who will live 100 years from now?',
      },
      {
        id: 'p11',
        text: 'Are you the same person you were ten years ago? What stays, if anything?',
      },
      {
        id: 'p12',
        text: 'What would you do differently if you knew no one would ever find out?',
      },
    ],
  },
];
