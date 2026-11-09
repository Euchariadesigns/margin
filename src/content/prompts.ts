/**
 * MARGIN PROMPTS: edit this file to change the prompts.
 *
 * How it works:
 * - Prompts are shown in the order they appear below, top to bottom.
 * - Each completed session moves the user to the next prompt, the next day.
 * - Each level has its own thinking time, in minutes.
 *
 * Editing safely:
 * - Change any prompt's text freely: keep it inside the 'quote marks'.
 *   To use an apostrophe, type ’ (curly) or put a \ before it: don\'t
 * - Each prompt has an `id`. Never change or reuse an id once the app is
 *   released: the app uses it to remember which prompts were done.
 *   For a new prompt, pick a new id (for example 'p101').
 * - Keep the commas between items.
 *
 * Launch plan: 100 prompts in 5 levels, every level 30 minutes for the
 * first month. To raise a level's thinking time later, change its
 * `thinkingMinutes`.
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
    name: 'Noticing your own life',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p001', text: 'What is one habit you have that you’ve never questioned? Why do you think you do it?' },
      { id: 'p002', text: 'Think of a decision you made this week. What did you weigh, and what did you leave out?' },
      { id: 'p003', text: 'What is something you believed as a child that you no longer believe? What changed your mind?' },
      { id: 'p004', text: 'Pick an everyday object near you. Why is it designed the way it is, and what would you change?' },
      { id: 'p005', text: 'What part of your day do you look forward to most? What exactly makes it good?' },
      { id: 'p006', text: 'When did you last change your mind about something small? What made you change it?' },
      { id: 'p007', text: 'What is something you do differently from most people you know? Where did that come from?' },
      { id: 'p008', text: 'Think of a place you go to often. What have you never really noticed about it?' },
      { id: 'p009', text: 'What is a question you were afraid to ask recently? What stopped you?' },
      { id: 'p010', text: 'Which of your possessions would be hardest to give away? What does it hold for you?' },
      { id: 'p011', text: 'What does a good day look like for you, and how often do you actually have one?' },
      { id: 'p012', text: 'Think of a skill you learned slowly. What finally made it click?' },
      { id: 'p013', text: 'What is something you spend time or money on that others might find strange? Explain why it matters to you.' },
      { id: 'p014', text: 'When do you feel most like yourself? What is different about those moments?' },
      { id: 'p015', text: 'What were you worried about a year ago? What happened to that worry?' },
      { id: 'p016', text: 'Think of a recent conversation that stayed with you. Why that one?' },
      { id: 'p017', text: 'What rule do you follow that nobody ever told you to follow?' },
      { id: 'p018', text: 'What is something you keep putting off? What are you really avoiding?' },
      { id: 'p019', text: 'Describe your morning as if you were a stranger watching it. What would they conclude about you?' },
      { id: 'p020', text: 'What is one thing you know well that most people around you don’t? How did you come to know it?' },
    ],
  },
  {
    name: 'Questioning assumptions',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p021', text: 'What is something “everyone knows” that you’ve never checked for yourself? How could you find out if it’s true?' },
      { id: 'p022', text: 'Why do we feel embarrassed? What is embarrassment actually protecting?' },
      { id: 'p023', text: 'Is being busy the same as being productive? Where is the difference in your own life?' },
      { id: 'p024', text: 'Why do some things feel unfair even when no rule was broken?' },
      { id: 'p025', text: 'What makes advice good? Think of the best advice you’ve ever been given.' },
      { id: 'p026', text: 'Why do people keep things they never use?' },
      { id: 'p027', text: 'What is the difference between being confident and being right?' },
      { id: 'p028', text: 'Take a common saying, like “Everything happens for a reason.” When is it true, and when is it false?' },
      { id: 'p029', text: 'Why is it easier to notice other people’s mistakes than our own?' },
      { id: 'p030', text: 'What would change if nobody could lie for a single day? Would it be better or worse?' },
      { id: 'p031', text: 'What makes something boring? Is the boredom in the thing, or in you?' },
      { id: 'p032', text: 'Why do we trust some strangers and not others? What are you actually reading?' },
      { id: 'p033', text: 'Is it possible to be too honest? Where would you draw the line?' },
      { id: 'p034', text: 'What do we lose when everything becomes convenient?' },
      { id: 'p035', text: 'Why do first impressions stick, even when we know they can be wrong?' },
      { id: 'p036', text: 'What is the difference between a rule and a habit? Which one shapes your life more?' },
      { id: 'p037', text: 'How can you tell the difference between a gut feeling and a fear?' },
      { id: 'p038', text: 'Why do people enjoy sad songs and sad stories?' },
      { id: 'p039', text: 'What makes a question a good question?' },
      { id: 'p040', text: 'Is success something you reach, or something you do? What does it mean in your own life?' },
    ],
  },
  {
    name: 'Other perspectives',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p041', text: 'Is it ever right to break a promise? Where exactly is the line for you?' },
      { id: 'p042', text: 'Think of someone you disagree with. Make the strongest possible case for their view.' },
      { id: 'p043', text: 'What makes a place feel like home? Could you build that anywhere?' },
      { id: 'p044', text: 'If you could keep only three of your beliefs, which would they be, and why those?' },
      { id: 'p045', text: 'How would your closest friend describe you to a stranger? Where would they be wrong?' },
      { id: 'p046', text: 'Pick a job you’ve never done. What do you imagine is the hardest part that nobody sees?' },
      { id: 'p047', text: 'Think of a disagreement you were part of. Tell the story from the other person’s side.' },
      { id: 'p048', text: 'How would someone from 200 years ago make sense of your ordinary day?' },
      { id: 'p049', text: 'What does a child understand that adults often forget?' },
      { id: 'p050', text: 'Think of a choice the adults who raised you made that you once disagreed with. Why might they have made it?' },
      { id: 'p051', text: 'What would a visitor from another culture find strange about how you celebrate, or how you grieve?' },
      { id: 'p052', text: 'Who is someone you judged too quickly? What might you have missed?' },
      { id: 'p053', text: 'Imagine your street redesigned by a child, an older person and someone who uses a wheelchair. What would each change?' },
      { id: 'p054', text: 'Think of an animal you know well. What does it seem to care about, and what does that make you notice about yourself?' },
      { id: 'p055', text: 'If you had grown up in a different country, which of your opinions would probably be different?' },
      { id: 'p056', text: 'What does the generation before yours think your generation gets wrong? Are they right?' },
      { id: 'p057', text: 'Think of a villain from a story. What would they say in their own defense?' },
      { id: 'p058', text: 'What do you expect from your friends that you don’t always give?' },
      { id: 'p059', text: 'Imagine a week without your phone. What would you notice, what would you miss, and what wouldn’t you miss?' },
      { id: 'p060', text: 'Who taught you something important without meaning to? What was it?' },
    ],
  },
  {
    name: 'Values and choices',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p061', text: 'What do you value that you rarely make time for? What would it take to change that?' },
      { id: 'p062', text: 'Is it better to be kind or to be honest, when you can’t be both?' },
      { id: 'p063', text: 'What do you owe a stranger?' },
      { id: 'p064', text: 'When is it right to give up on something?' },
      { id: 'p065', text: 'Is a good intention enough if the result causes harm?' },
      { id: 'p066', text: 'What would you refuse to do, even for a lot of money? Why that?' },
      { id: 'p067', text: 'How do you decide whom to trust with something important?' },
      { id: 'p068', text: 'Is it fair to judge people from the past by today’s values?' },
      { id: 'p069', text: 'What makes a life meaningful? Can it be meaningful if nobody notices?' },
      { id: 'p070', text: 'If you could change one thing about how people treat each other, what would it be, and what might go wrong?' },
      { id: 'p071', text: 'When should you follow a rule you believe is wrong?' },
      { id: 'p072', text: 'What is the difference between pride and self-respect?' },
      { id: 'p073', text: 'Is forgiveness something you give to someone else, or to yourself?' },
      { id: 'p074', text: 'How much of who you are did you choose?' },
      { id: 'p075', text: 'What is a sacrifice you would make for someone, and what does it say about what you value?' },
      { id: 'p076', text: 'Should we always try to be happy? What might be worth more?' },
      { id: 'p077', text: 'What is the right amount of ambition?' },
      { id: 'p078', text: 'Is it wrong to stay silent when you see something unfair?' },
      { id: 'p079', text: 'What would a perfectly fair world look like? Would you want to live in it?' },
      { id: 'p080', text: 'Which is worse: regretting something you did, or something you didn’t do?' },
    ],
  },
  {
    name: 'Bigger questions',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p081', text: 'How do you know a memory happened the way you remember it?' },
      { id: 'p082', text: 'What do you owe to people who will live 100 years from now?' },
      { id: 'p083', text: 'Are you the same person you were ten years ago? What stays, if anything?' },
      { id: 'p084', text: 'What would you do differently if you knew no one would ever find out?' },
      { id: 'p085', text: 'Can you think about something without using words? How would you know?' },
      { id: 'p086', text: 'What is the difference between knowing something and believing it?' },
      { id: 'p087', text: 'Would you want to know exactly how your life will turn out? Why or why not?' },
      { id: 'p088', text: 'What makes something real? Is a dream less real than a memory?' },
      { id: 'p089', text: 'Where does a thought come from? Try to catch one as it arrives.' },
      { id: 'p090', text: 'Is time something that passes, or something we move through?' },
      { id: 'p091', text: 'Could a machine ever truly understand a poem? What would understanding require?' },
      { id: 'p092', text: 'What would be lost if everyone agreed about everything?' },
      { id: 'p093', text: 'Is there anything you know for certain? How do you know it?' },
      { id: 'p094', text: 'Why does beauty exist? Does it serve a purpose?' },
      { id: 'p095', text: 'What is the self: your body, your memories, or something else?' },
      { id: 'p096', text: 'If you could live forever, would your choices still matter?' },
      { id: 'p097', text: 'What is something that can’t be explained, only experienced?' },
      { id: 'p098', text: 'Does it matter whether you have free will, if you feel free either way?' },
      { id: 'p099', text: 'What is the difference between being alone and being lonely?' },
      { id: 'p100', text: 'After all these questions, what question would you most like to spend a lifetime thinking about?' },
    ],
  },
];
