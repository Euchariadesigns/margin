/**
 * MARGIN PROMPTS: edit this file to change the prompts.
 *
 * WHAT MAKES A GOOD MARGIN PROMPT
 * It must be interesting enough to make someone think. Never vague.
 * - Starts from something concrete: a situation, an object, a memory,
 *   or a scenario the person can picture.
 * - Has a tension or puzzle: two things pulling against each other,
 *   or something that doesn’t quite add up.
 * - Has no single right answer and can’t be answered in one sentence.
 * - Needs only the person’s own experience and reasoning, no research.
 * - Gives enough to think about for 30 minutes, and leads to writing.
 * Avoid: big abstract questions (“What is happiness?”), yes/no questions,
 * questions about facts.
 *
 * How it works:
 * - Prompts are shown in the order they appear below, top to bottom.
 * - Each completed session moves the user to the next prompt, the next day.
 * - Each level has its own thinking time, in minutes.
 *
 * Topping up:
 * - Add new prompts at the END of the list (in the last level, or in a new
 *   level below it), so people already partway through still get them.
 * - Give each new prompt a new id: 'p101', 'p102', and so on.
 *
 * Editing safely:
 * - Change any prompt’s text freely: keep it inside the 'quote marks'.
 *   To use an apostrophe, type ’ (curly) or put a \ before it: don\'t
 * - Never change or reuse an id once the app is released: the app uses it
 *   to remember which prompts were done.
 * - Keep the commas between items.
 *
 * Launch plan: every level is 30 minutes for the first month. To raise a
 * level’s thinking time later, change its `thinkingMinutes`.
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
      { id: 'p001', text: 'Pick a habit you’ve had for years and never questioned. Trace it back: where did it start, and would you choose it today if you were starting fresh?' },
      { id: 'p002', text: 'Think of a decision you made this week. List what you weighed. Now find one thing you didn’t consider at all. Why did it never come up?' },
      { id: 'p003', text: 'What is something you believed as a child that you no longer believe? Did it change in one moment or fade slowly, and what does that say about how you change your mind?' },
      { id: 'p004', text: 'Pick an everyday object within reach. Why is it shaped the way it is? Find one design decision that serves the maker more than it serves you.' },
      { id: 'p005', text: 'Which part of your day do you look forward to most? Take it apart: if you removed one element at a time, which one would make it stop being good?' },
      { id: 'p006', text: 'Think of a time you were sure you were right and later found out you were wrong. What did being sure feel like from the inside, and how is that different from actually being right?' },
      { id: 'p007', text: 'What is something you do differently from almost everyone you know? Is it a choice you made, or something you never noticed until now?' },
      { id: 'p008', text: 'Think of a route you travel almost every day. Describe it from memory, in detail. What does your memory leave out, and why those things?' },
      { id: 'p009', text: 'Think of a question you wanted to ask recently but didn’t. What did you imagine would happen if you asked? How likely was that, really?' },
      { id: 'p010', text: 'Which of your possessions would be hardest to give away, even though it’s worth little money? What exactly would you lose: the object, or what it stands for?' },
      { id: 'p011', text: 'Describe a good day for you in detail. Now count how many of those you had last month. What stands between you and more of them, and is it really what you think?' },
      { id: 'p012', text: 'Think of a skill you learned slowly. Was there a moment it suddenly clicked? What changed in that moment: you, the method, or something else?' },
      { id: 'p013', text: 'What do you spend time or money on that others might find strange? Defend it to a skeptical friend, and notice which of your arguments you find least convincing yourself.' },
      { id: 'p014', text: 'When do you feel most like yourself, and when least? What is there in the first moment that is missing in the second?' },
      { id: 'p015', text: 'What were you most worried about a year ago? What actually happened? What does that suggest about the thing you’re worried about now?' },
      { id: 'p016', text: 'Think of a recent conversation that stuck with you. Was it what was said, how it was said, or what wasn’t said?' },
      { id: 'p017', text: 'Find a rule you follow that no one ever told you to follow. Where did it come from, and what would happen if you broke it tomorrow?' },
      { id: 'p018', text: 'What is something you keep putting off? Picture yourself starting it right now. Where exactly do you feel resistance, and what is that resistance made of?' },
      { id: 'p019', text: 'Describe your morning as if a stranger were secretly watching it. What would they guess you care about most? Would they be right?' },
      { id: 'p020', text: 'What do you know well that most people around you don’t? How did you learn it, and what does knowing it make you notice that others miss?' },
    ],
  },
  {
    name: 'Questioning assumptions',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p021', text: 'Pick something the people around you treat as obviously true. Where did you first hear it? What would it take to convince you it’s wrong?' },
      { id: 'p022', text: 'Think of the last time you felt embarrassed. What were you afraid people would think? Would they really have thought it, and why did it matter so much right then?' },
      { id: 'p023', text: 'Look back at your last busy day. Which hours actually moved something forward, and which only felt like work? What makes busyness feel productive when it isn’t?' },
      { id: 'p024', text: 'Think of a time something felt unfair even though no rule was broken. What rule did it break that isn’t written down anywhere?' },
      { id: 'p025', text: 'What is the best advice you’ve ever been given? Why did it work for you, when the same words might mean nothing to someone else?' },
      { id: 'p026', text: 'Find something you own but haven’t used in a year. Why is it still here? Try to name the real reason, not the first one that comes to mind.' },
      { id: 'p027', text: 'Think of someone who is very confident and someone who is often right. Are they the same person? Why might confidence and being right drift apart?' },
      { id: 'p028', text: 'Take a common saying, like “Everything happens for a reason” or “Follow your passion.” Find one situation where it’s wise and one where it would do real harm. What’s the difference?' },
      { id: 'p029', text: 'Think of a mistake you noticed someone else make recently. Have you ever made a similar one? Why was theirs so much easier to see?' },
      { id: 'p030', text: 'Imagine that for one day nobody could lie, not even small polite lies. Walk through your own day. Which moments would get better, and which would go badly?' },
      { id: 'p031', text: 'Think of something you find boring that someone else loves. What do they see in it that you don’t? Is boredom a fact about the thing, or about where you’re looking?' },
      { id: 'p032', text: 'You need directions in a city you don’t know. Which stranger do you choose to ask, and why? What are you reading in a face in those few seconds, and how often is it right?' },
      { id: 'p033', text: 'Think of a time you held back the truth to protect someone. Was it the right call? What would have had to be different for honesty to be the better choice?' },
      { id: 'p034', text: 'Pick something that used to take effort and is now easy, like finding your way, listening to music or meeting people. What did the effort give you that the convenience took away?' },
      { id: 'p035', text: 'Think of someone you first misjudged. What did your first impression get wrong, and why did it take so long to let go of it?' },
      { id: 'p036', text: 'Pick something you do every day. Is it a rule you follow or a habit you have? What changes when you look at it as one or the other?' },
      { id: 'p037', text: 'Think of a time your gut told you something. Was it right? Looking back, how could you have told whether it was intuition or fear?' },
      { id: 'p038', text: 'Why would anyone choose to listen to a sad song when they’re already sad? Think of a time you did. What did it give you?' },
      { id: 'p039', text: 'Think of a question someone asked you that changed how you saw something. What made it so good? Could you write a question like that for someone you know?' },
      { id: 'p040', text: 'Picture someone you consider successful. Now describe what they actually do on an ordinary Tuesday. Is success the result, or the Tuesday?' },
    ],
  },
  {
    name: 'Other perspectives',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p041', text: 'Think of a promise you broke, or one someone broke to you. Was breaking it ever the right thing? Where is the line between keeping your word and being trapped by it?' },
      { id: 'p042', text: 'Think of a view you strongly disagree with. Make the strongest case for it you can, strong enough that someone who holds it would say “Yes, that’s why.” What did you learn?' },
      { id: 'p043', text: 'Think of a place that felt like home but wasn’t your house. What made it feel that way? Could you recreate that feeling in a new city, and what would you need?' },
      { id: 'p044', text: 'If you could keep only three of your beliefs and had to let go of all the rest, which three would you keep? What do they have in common?' },
      { id: 'p045', text: 'How would your closest friend describe you to a stranger? Write their description. Where would they be wrong, and why haven’t you corrected them?' },
      { id: 'p046', text: 'Pick a job you see often but have never done, like bus driver, nurse or cashier. What is the hardest part of their day that nobody watching would notice?' },
      { id: 'p047', text: 'Think of a disagreement you were part of. Retell it from the other person’s side, in their words, as if you were them. What changes?' },
      { id: 'p048', text: 'Imagine someone from 200 years ago spending a day with you. What would amaze them most? What would worry them most?' },
      { id: 'p049', text: 'Think of something a child said that made you stop and think. What did they see that you had stopped seeing?' },
      { id: 'p050', text: 'Think of a choice the adults who raised you made that you once disagreed with. Put yourself in their position, with their worries and what they knew then. Would you choose differently?' },
      { id: 'p051', text: 'Pick a custom from your own culture, like how you greet people, share a meal or mark a birthday. How would you explain why you do it to someone who finds it strange?' },
      { id: 'p052', text: 'Think of someone you judged too quickly. What did you assume, what turned out to be true, and what clue did you miss at the start?' },
      { id: 'p053', text: 'Imagine your street redesigned by a seven-year-old, an eighty-year-old and someone who uses a wheelchair. What would each change first? What does that say about who it was built for?' },
      { id: 'p054', text: 'Imagine a day from the point of view of an animal you know well. What does it care about? What do you worry about that it never would?' },
      { id: 'p055', text: 'Pick an opinion you hold strongly. If you had grown up in a different country or family, would you still hold it? What does that tell you about where it came from?' },
      { id: 'p056', text: 'What does the generation older than you think your generation gets wrong? Find the part of their criticism that is actually fair.' },
      { id: 'p057', text: 'Pick a villain from a story you know. Write their defense in their own voice. At what point do you start to understand them?' },
      { id: 'p058', text: 'What do you expect from your friends that you don’t always give back? Why does that gap feel fair to you?' },
      { id: 'p059', text: 'Imagine a week without your phone. Go through it day by day. What would you actually miss, what would you only think you’d miss, and what might fill the space?' },
      { id: 'p060', text: 'Who taught you something important without meaning to, maybe through a mistake or simply by how they lived? What was it, and do they know?' },
    ],
  },
  {
    name: 'Values and choices',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p061', text: 'Name something you say you value but rarely make time for. Look at last week. What did you choose instead, each time? What do those choices say you really value?' },
      { id: 'p062', text: 'A friend shows you something they made and are proud of, and you don’t like it. What do you say? Where does kindness end and dishonesty begin?' },
      { id: 'p063', text: 'A stranger drops their wallet and walks on. You’d pick it up. Would you walk ten minutes to return it? An hour? A day? Where do you stop, and why there?' },
      { id: 'p064', text: 'Think of something you gave up on and something you kept going with. How did you know which was which? Is there a way to tell before it’s too late?' },
      { id: 'p065', text: 'Someone tries to help you and makes things worse. Should you judge them by what they meant or by what happened? Does your answer change when you are the one who made it worse?' },
      { id: 'p066', text: 'Name something you would refuse to do, even for a lot of money. Now raise the amount until it’s life-changing. Does your answer hold? What is it protecting?' },
      { id: 'p067', text: 'Who would you call at 3 a.m. with a real problem? How did they earn that place, and who would call you?' },
      { id: 'p068', text: 'Pick a person from history who is admired but did something we now see as wrong. How should we remember them? What might people one day judge us for?' },
      { id: 'p069', text: 'Imagine someone who lives quietly, helps a few people and is forgotten soon after they die. Was their life meaningful? What would it need, to count?' },
      { id: 'p070', text: 'If you could change one thing about how people treat each other, what would it be? Now imagine everyone changes overnight. What goes wrong that you didn’t expect?' },
      { id: 'p071', text: 'Think of a rule you believe is wrong but follow anyway, at work, at school or at home. Why do you follow it? What would make you stop?' },
      { id: 'p072', text: 'Think of a moment you felt proud and a moment you felt self-respect. How did they feel different, and which one lasted longer?' },
      { id: 'p073', text: 'Think of someone you have forgiven, or haven’t. Who did forgiving change more, them or you? Can you forgive someone who isn’t sorry?' },
      { id: 'p074', text: 'List five things that make you who you are. For each one, decide: did you choose it, or did it happen to you? Look at the list. What surprises you?' },
      { id: 'p075', text: 'What would you give up for someone you love: your time, your plans, your comfort? Where is your limit, and can you name the reason?' },
      { id: 'p076', text: 'Imagine a pill that keeps you happy all the time, with no side effects. Would you take it? If not, what are you protecting that matters more than happiness?' },
      { id: 'p077', text: 'Think of someone more ambitious than you and someone less. What does each one gain and lose? Where would you want to sit between them, and why?' },
      { id: 'p078', text: 'Someone is being mocked when they’re not in the room, and everyone laughs. What do you do? What does staying silent cost you, and what does speaking up cost?' },
      { id: 'p079', text: 'Imagine a world where everyone gets exactly what they deserve, no more and no less. Who decides what is deserved? Would you want to live there?' },
      { id: 'p080', text: 'Think of one thing you did and regret, and one thing you didn’t do and regret. Which regret is louder today, and why?' },
    ],
  },
  {
    name: 'Bigger questions',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p081', text: 'Pick a vivid memory from childhood. How much of it do you actually remember, and how much comes from photos or stories you were told? How could you tell the difference?' },
      { id: 'p082', text: 'Imagine someone living where you live, 100 years from now. What would they thank your generation for, and what would they blame it for? What do you owe them?' },
      { id: 'p083', text: 'Think of yourself ten years ago. What do you share with that person besides a name and a body? If so much has changed, what makes you the same person?' },
      { id: 'p084', text: 'Imagine you could do anything for a week and no one would ever find out. What would you do? What does that list tell you about why you behave the way you normally do?' },
      { id: 'p085', text: 'Try to think of something without any words in your head: a taste, a place, a feeling. Can you do it? If words aren’t needed, what is thinking made of?' },
      { id: 'p086', text: 'Choose one thing you know and one thing you believe. How are they different? Could something you know turn out to be only a belief?' },
      { id: 'p087', text: 'Someone offers to tell you exactly how your life will turn out. Would you listen? What would knowing change about how you live tomorrow?' },
      { id: 'p088', text: 'Think of a dream that felt completely real while you were in it. How do you know you’re not in one now? What makes something real?' },
      { id: 'p089', text: 'Sit still for one minute and watch your thoughts. Where did the first one come from? Did you choose it, or did it simply arrive?' },
      { id: 'p090', text: 'Why does an hour in a waiting room feel longer than an hour with a friend? If time can stretch and shrink like that, what are you actually measuring?' },
      { id: 'p091', text: 'A machine writes a poem that moves you to tears. Does it matter that it didn’t mean it? What would understanding a poem actually require?' },
      { id: 'p092', text: 'Imagine everyone suddenly agreed on everything: politics, taste, right and wrong. What would be gained? What would be lost that you might not expect?' },
      { id: 'p093', text: 'Find one thing you are completely certain of. Now try as hard as you can to doubt it. What, if anything, survives?' },
      { id: 'p094', text: 'Think of something you find beautiful that has no use at all. Why does it move you? What would we lose if we only valued useful things?' },
      { id: 'p095', text: 'Your body slowly replaces its cells and your memories fade and shift. So what exactly is “you”? Try to point to it.' },
      { id: 'p096', text: 'Imagine you could live forever. Would you still finish things, keep promises or take risks? What does having limited time give to the choices we make?' },
      { id: 'p097', text: 'Think of an experience you’ve never managed to explain properly to someone else. What gets lost when you try? Is some knowledge only possible by living it?' },
      { id: 'p098', text: 'Think of a choice you made today. Could you really have chosen differently, or did everything about you make that choice certain? Does the answer change how you feel about it?' },
      { id: 'p099', text: 'Think of a time you were alone and content, and a time you were with people and lonely. What made the difference?' },
      { id: 'p100', text: 'Look back over the questions you’ve thought about. Which one stayed with you longest? Write the question you’d most like to spend a lifetime thinking about, and why.' },
    ],
  },
];
