/**
 * The welcome write-up shown the very first time Margin is opened.
 * Written by Eucharia.
 *
 * Four paragraphs (a blank line, "\n\n", starts a new one). It all
 * starts grey and turns dark as they read (Figma: the two "intro page"
 * frames are the start and the end).
 *
 * It's split into pieces only so parts can look different if wanted:
 * - `startsRead`: shown dark from the start.
 * - `accent`: shown in the lime accent colour.
 * Neither is used right now.
 *
 * To edit: change the words freely. Keep a space at the end of a piece
 * when the next piece is a new word.
 */
export type IntroPiece = { text: string; startsRead?: boolean; accent?: boolean };

export const introTitle = 'Welcome to Margin!';

export const introText: IntroPiece[] = [
  {
    text: 'For a long time, I noticed that most people including myself, were slowly losing the habit of thinking things through, of putting thoughts into words, of having ideas of our own.\n\n',
  },
  { text: 'I kept asking: what’s really going on? And how can we get better? ' },
  { text: 'Margin' },
  {
    text: ' is our answer: the deliberate art of thinking through a question, then writing your thoughts down.\n\n',
  },
  {
    text: 'Each day you get one question. You take a few quiet minutes to think, then write by hand in your own notebook. When you’re done, you take a photo of your page. It stays on your phone, a record of your thinking that only you can see.\n\n',
  },
  {
    text: 'The questions start easy and get deeper, little by little. The change is subtle, but we hope you’ll see it when you look back from Day 30 to Day 1, and that you’ll spread the gospel of Margin. There are no right answers. Margin will never grade you. All you need is a notebook and a pen.',
  },
];

export const introSignature = 'Eucharia, founder of Margin';

export const introButton = 'Get started';
