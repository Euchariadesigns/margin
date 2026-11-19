/**
 * MARGIN PROMPTS: edit this file to change the prompts.
 *
 * THE MOST IMPORTANT RULE: VERY PROGRESSIVE
 * Margin builds a habit of thinking. The start must feel easy and
 * welcoming; depth comes slowly. Each prompt is a little deeper than the
 * one before it.
 *
 *   Level 1: Warming up. Short, light, everyday. One simple question,
 *            maybe a small “why”. Anyone can answer it.
 *   Level 2: Looking closer. Still about your own life, with one small
 *            step of reflection (why? how? what changed?).
 *   Level 3: Seeing other sides. Step outside yourself and imagine how
 *            someone else sees things.
 *   Level 4: Weighing what matters. Real dilemmas with two sides and no
 *            easy answer.
 *   Level 5: Thinking deeply. Big ideas (memory, self, time, truth),
 *            always starting from something concrete.
 *
 * At every level: specific, never vague. A prompt should give the person
 * a clear place to start thinking.
 *
 * How it works:
 * - Prompts are shown in the order they appear below, top to bottom.
 * - Each completed session moves the user to the next prompt, the next day.
 *
 * Topping up:
 * - Add new prompts at the END of the list (in the last level, or in a new
 *   level below it), so people already partway through still get them.
 * - Give each new prompt a new id: 'p101', 'p102', and so on.
 *
 * Hints (optional): a few words teasing a prompt, shown the day before
 * on "Gap closed" as "Tomorrow’s question is about <hint>." Without one,
 * it just says "See you tomorrow."
 *
 * Editing safely:
 * - Change any prompt’s text freely: keep it inside the 'quote marks'.
 *   To use an apostrophe, type ’ (curly) or put a \ before it: don\'t
 * - Never change or reuse an id once the app is released: the app uses it
 *   to remember which prompts were done.
 * - Keep the commas between items.
 *
 * Thinking time: people choose it in Settings (1 minute until they do),
 * so the levels' `thinkingMinutes` aren't used right now. They're kept in
 * case thinking time should grow with the levels again later.
 */

export type Prompt = {
  /** Permanent name for this prompt. Never change after release. */
  id: string;
  /** The question shown to the user. */
  text: string;
  /**
   * Optional teaser, shown the day before on "Gap closed":
   * "Tomorrow’s question is about <hint>." Give a taste, not the question.
   */
  hint?: string;
};

export type Level = {
  /** Short name for the level (for us; may or may not be shown in the app). */
  name: string;
  /** Not used right now: the thinking time is chosen in Settings. */
  thinkingMinutes: number;
  prompts: Prompt[];
};

export const levels: Level[] = [
  {
    name: 'Warming up',
    thinkingMinutes: 5,
    prompts: [
      { id: 'p001', text: 'What’s something small you changed your mind about recently? What changed it?' },
      { id: 'p002', text: 'What’s one small thing that made you smile today?', hint: 'a small thing that made you smile' },
      { id: 'p003', text: 'What’s a song you never get tired of? What do you love about it?', hint: 'a song you never get tired of' },
      { id: 'p004', text: 'If you could become really good at one hobby overnight, which would you pick?', hint: 'a skill you could have overnight' },
      { id: 'p005', text: 'Which room in your home do you spend the most time in? Why that one?', hint: 'the room you spend most of your time in' },
      { id: 'p006', text: 'What’s something you’re looking forward to this month?', hint: 'something you’re looking forward to' },
      { id: 'p007', text: 'Who was the last person who made you laugh? What did they do?', hint: 'the last person who made you laugh' },
      { id: 'p008', text: 'What’s your favorite time of day? What happens then that you like?', hint: 'the best part of your day' },
      { id: 'p009', text: 'You have a free Saturday with no plans. How do you spend it?', hint: 'a Saturday with nothing planned' },
      { id: 'p010', text: 'What’s one thing you use every single day? Could you live without it?', hint: 'something you use every single day' },
      { id: 'p011', text: 'What’s a smell that reminds you of a place? Where does it take you?', hint: 'a smell that takes you somewhere' },
      { id: 'p012', text: 'What did you want to be when you were little? Why that?', hint: 'who you wanted to be as a child' },
      { id: 'p013', text: 'What’s something new you learned recently, big or small?', hint: 'something new you learned' },
      { id: 'p014', text: 'Think of a teacher you remember. What did they do that stuck with you?', hint: 'a teacher you still remember' },
      { id: 'p015', text: 'What’s something you always do the same way, like making tea or packing a bag? Why that way?', hint: 'a little ritual of yours' },
      { id: 'p016', text: 'What’s a small thing that annoys you more than it should? Why does it get to you?', hint: 'a small thing that annoys you' },
      { id: 'p017', text: 'If you could have dinner with anyone, living or not, who would it be? What would you ask first?', hint: 'dinner with anyone you like' },
      { id: 'p018', text: 'What’s a compliment you still remember? Why did it stay with you?', hint: 'a compliment that stayed with you' },
      { id: 'p019', text: 'What’s something you were proud to finish? How did it feel?', hint: 'something you were proud to finish' },
      { id: 'p020', text: 'What’s a place you’d love to visit? What do you picture yourself doing there?', hint: 'a place you’d love to go' },
    ],
  },
  {
    name: 'Looking closer',
    thinkingMinutes: 10,
    prompts: [
      { id: 'p021', text: 'What’s a habit you’d like to start? What has stopped you so far?', hint: 'a habit you’d like to start' },
      { id: 'p022', text: 'Think of a decision you made this week. How did you decide?' },
      { id: 'p023', text: 'What’s something you believed as a child that turned out not to be true? How did you find out?' },
      { id: 'p024', text: 'When do you feel most like yourself? What are you usually doing?' },
      { id: 'p025', text: 'What’s the best advice anyone has given you? Did you follow it?' },
      { id: 'p026', text: 'What’s something you keep putting off? What makes it hard to start?' },
      { id: 'p027', text: 'Think of a friendship that has lasted a long time. Why do you think it lasted?' },
      { id: 'p028', text: 'What were you worried about a year ago? How did it turn out?' },
      { id: 'p029', text: 'What are you good at that most people don’t know about? How did you get good at it?' },
      { id: 'p030', text: 'Think of a time you changed your mind about someone. What changed it?' },
      { id: 'p031', text: 'What does a really good day look like for you? How often do you get one?' },
      { id: 'p032', text: 'What’s a rule from the home you grew up in that you still follow? Do you agree with it now?' },
      { id: 'p033', text: 'Which of your belongings would be hardest to lose? Why that one?' },
      { id: 'p034', text: 'Think of a time you felt embarrassed. Looking back, was it as big as it felt then?' },
      { id: 'p035', text: 'What’s something you used to love but don’t anymore? What changed: you, or it?' },
      { id: 'p036', text: 'Think of a skill that took you a long time to learn. What finally made it click?' },
      { id: 'p037', text: 'What’s a question you wish people asked you more often? How would you answer it?' },
      { id: 'p038', text: 'Who do you go to for advice? Why them?' },
      { id: 'p039', text: 'What’s one thing you’d change about your daily routine? What’s stopping you?' },
      { id: 'p040', text: 'Think of a recent conversation that stayed with you. Why do you think it did?' },
    ],
  },
  {
    name: 'Seeing other sides',
    thinkingMinutes: 15,
    prompts: [
      { id: 'p041', text: 'Think of someone you disagree with about something. Why might they see it the way they do?' },
      { id: 'p042', text: 'How would your best friend describe you to someone who has never met you? Would you agree?' },
      { id: 'p043', text: 'Pick a job you see every day but have never done, like bus driver or cashier. What’s the hardest part that nobody notices?' },
      { id: 'p044', text: 'Think of a disagreement you had recently. How would the other person tell the story?' },
      { id: 'p045', text: 'What would someone from 100 years ago find most surprising about your normal day?' },
      { id: 'p046', text: 'Think of something a child said that made you think. What did they notice that adults miss?' },
      { id: 'p047', text: 'Think of a decision the adults who raised you made that you didn’t like at the time. Can you see why they made it now?' },
      { id: 'p048', text: 'Think of someone you judged too quickly. What did you get wrong about them?' },
      { id: 'p049', text: 'What makes a place feel like home? Could you feel at home somewhere completely new?' },
      { id: 'p050', text: 'Is it ever okay to break a promise? Think of a real example.' },
      { id: 'p051', text: 'What’s a custom from your culture that might seem strange to an outsider? How would you explain it to them?' },
      { id: 'p052', text: 'If you had grown up in another country, which of your opinions might be different?' },
      { id: 'p053', text: 'What does the generation older than yours think your generation gets wrong? Is any of it fair?' },
      { id: 'p054', text: 'Pick a villain from a film or book. What would they say to defend themselves?' },
      { id: 'p055', text: 'What do you expect from your friends that you don’t always give back?' },
      { id: 'p056', text: 'Imagine a week without your phone. What would you miss, and what wouldn’t you miss at all?' },
      { id: 'p057', text: 'Who taught you something important without meaning to? What was it?' },
      { id: 'p058', text: 'Think of a time you held back the truth to protect someone’s feelings. Was it the right choice?' },
      { id: 'p059', text: 'Think of someone who sees the world very differently from you. What could you learn from the way they see it?' },
      { id: 'p060', text: 'Make the strongest case you can for an opinion you disagree with. Did anything surprise you?' },
    ],
  },
  {
    name: 'Weighing what matters',
    thinkingMinutes: 20,
    prompts: [
      { id: 'p061', text: 'Name something you say you value but rarely make time for. What did you choose instead last week, and what does that say?' },
      { id: 'p062', text: 'A friend shows you something they made and are proud of, and you don’t like it. What do you say? Where does kindness end and dishonesty begin?' },
      { id: 'p063', text: 'A stranger drops their wallet and walks on. Would you walk ten minutes to return it? An hour? Where do you stop, and why there?' },
      { id: 'p064', text: 'Think of something you gave up on and something you kept going with. How did you know which was which?' },
      { id: 'p065', text: 'Someone tries to help you and makes things worse. Should you judge them by what they meant, or by what happened?' },
      { id: 'p066', text: 'What would you refuse to do, even for a lot of money? Now make it life-changing money. Does your answer hold?' },
      { id: 'p067', text: 'Is it fair to judge people from the past by today’s values? What might people one day judge us for?' },
      { id: 'p068', text: 'Think of a rule you believe is wrong but follow anyway. Why do you follow it? What would make you stop?' },
      { id: 'p069', text: 'Can you forgive someone who isn’t sorry? Think of a real situation.' },
      { id: 'p070', text: 'Imagine a pill that keeps you happy all the time, with no side effects. Would you take it? If not, what matters more than happiness?' },
      { id: 'p071', text: 'Someone is being mocked when they’re not in the room, and everyone laughs. What do you do? What does staying silent cost?' },
      { id: 'p072', text: 'Is a small lie that keeps the peace better than a truth that starts a fight? Where would you draw the line?' },
      { id: 'p073', text: 'List five things that make you who you are. Which did you choose, and which just happened to you?' },
      { id: 'p074', text: 'If you could change one thing about how people treat each other, what would it be? Now imagine it changes overnight. What goes wrong that you didn’t expect?' },
      { id: 'p075', text: 'Imagine someone who lives quietly, helps a few people and is soon forgotten. Was their life meaningful? What makes a life count?' },
      { id: 'p076', text: 'How much would you give up for someone you love: your time, your plans, your comfort? Where is your limit, and why there?' },
      { id: 'p077', text: 'Is it better to be very ambitious or content with what you have? Think of someone at each end. What does each gain and lose?' },
      { id: 'p078', text: 'Think of a time doing the right thing cost you something. Would you do it again?' },
      { id: 'p079', text: 'Imagine a world where everyone gets exactly what they deserve. Who decides what is deserved? Would you want to live there?' },
      { id: 'p080', text: 'Think of one thing you did and regret, and one thing you didn’t do and regret. Which regret is louder today, and why?' },
    ],
  },
  {
    name: 'Thinking deeply',
    thinkingMinutes: 30,
    prompts: [
      { id: 'p081', text: 'Think of a time you were alone and content, and a time you were with people and lonely. What made the difference?' },
      { id: 'p082', text: 'Pick a vivid memory from childhood. How much of it do you actually remember, and how much comes from photos or stories? How could you tell the difference?' },
      { id: 'p083', text: 'Think of yourself ten years ago. What do you share with that person besides a name and a body? If so much has changed, what makes you the same person?' },
      { id: 'p084', text: 'Imagine you could do anything for a week and no one would ever find out. What would you do? What does that tell you about why you normally behave the way you do?' },
      { id: 'p085', text: 'Imagine someone living where you live, 100 years from now. What would they thank your generation for, and what would they blame it for? What do you owe them?' },
      { id: 'p086', text: 'Choose one thing you know and one thing you believe. How are they different? Could something you know turn out to be only a belief?' },
      { id: 'p087', text: 'Someone offers to tell you exactly how your life will turn out. Would you listen? What would knowing change about how you live tomorrow?' },
      { id: 'p088', text: 'Think of a dream that felt completely real while you were in it. How do you know you’re not in one now? What makes something real?' },
      { id: 'p089', text: 'Sit still for one minute and watch your thoughts. Where did the first one come from? Did you choose it, or did it simply arrive?' },
      { id: 'p090', text: 'Why does an hour in a waiting room feel longer than an hour with a friend? If time can stretch and shrink like that, what are you actually measuring?' },
      { id: 'p091', text: 'Try to think of something without any words in your head: a taste, a place, a feeling. Can you do it? If words aren’t needed, what is thinking made of?' },
      { id: 'p092', text: 'A machine writes a poem that moves you to tears. Does it matter that it didn’t mean it? What would understanding a poem actually require?' },
      { id: 'p093', text: 'Imagine everyone suddenly agreed on everything: politics, taste, right and wrong. What would be gained? What would be lost that you might not expect?' },
      { id: 'p094', text: 'Think of something you find beautiful that has no use at all. Why does it move you? What would we lose if we only valued useful things?' },
      { id: 'p095', text: 'Find one thing you are completely certain of. Now try as hard as you can to doubt it. What, if anything, survives?' },
      { id: 'p096', text: 'Imagine you could live forever. Would you still finish things, keep promises or take risks? What does having limited time give to the choices we make?' },
      { id: 'p097', text: 'Think of an experience you’ve never managed to explain properly to someone else. What gets lost when you try? Is some knowledge only possible by living it?' },
      { id: 'p098', text: 'Your body slowly replaces its cells, and your memories fade and shift. So what exactly is “you”? Try to point to it.' },
      { id: 'p099', text: 'Think of a choice you made today. Could you really have chosen differently, or did everything about you make that choice certain? Does the answer change how you feel about it?' },
      { id: 'p100', text: 'Look back over the questions you’ve thought about. Which one stayed with you longest? Write the question you’d most like to spend a lifetime thinking about, and why.' },
    ],
  },
];
