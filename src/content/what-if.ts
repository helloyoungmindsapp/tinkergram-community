/**
 * Real ideas from students at TinkerGram's Silly Idea workshops, shown on the homepage gallery
 * "Ideas that started with a what if…".
 *
 * PRIVACY: no names, ages, schools or contact details, ever. Text is shortened from the student's own
 * submission. Drawings are cropped from the submission sheet so the participant name is not included.
 * Only add an idea from a real submission; never invent one.
 */
export type WhatIfIdea = {
  id: string;
  title: string;
  /** The problem the student noticed (short). */
  problem: string;
  /** Their idea (short). */
  idea: string;
  /** The student's own drawing, cropped: /what-if/<id>-<width>.webp */
  drawing?: { width: number; ratio: number; alt: string; dark?: boolean };
};

export const whatIfIdeas: WhatIfIdea[] = [
  {
    id: "magic-charging-cable",
    title: "Magic Charging Cable",
    problem: "My tablet runs out of power in the middle of class, and the charger is never near.",
    idea: "A cable that finds the nearest socket by itself, stretches any length, and is invisible to everyone but me.",
  },
  {
    id: "bedside-sipper-crane",
    title: "The Bedside Sipper Crane",
    problem: "Waking up thirsty at 3 AM, with the water bottle out of reach.",
    idea: "A crane arm on the bed frame holds a water pouch with a tube above your face. Sip, and straight back to sleep.",
    drawing: { width: 510, ratio: 510 / 260, alt: "Pencil drawing: a person lying in bed sipping from a tube that hangs from a crane arm holding a water pouch." },
  },
  {
    id: "happy-mistake-exam",
    title: "The Happy Mistake Exam",
    problem: "Children are afraid of making mistakes.",
    idea: "An exam where you only get marks for wrong answers. The more creative the wrong answer, the more marks.",
  },
  {
    id: "magic-drawing-box",
    title: "Magic Drawing Box",
    problem: "Sometimes I draw things I want, but they stay only on paper.",
    idea: "Put a picture of something in the box and lock it. When the alarm rings ten minutes later, the real thing is inside.",
    drawing: { width: 600, ratio: 602 / 336, alt: "A red sketch of a box with a wavy border on a black background.", dark: true },
  },
  {
    id: "table-wheels",
    title: "Table Wheels",
    problem: "Moving tables and chairs around is hard work.",
    idea: "Stick-on wheels that go under furniture legs, so you can just roll them where you want.",
  },
  {
    id: "textbook-magic",
    title: "Textbook Maayajaalam",
    problem: "Lots of kids lose marks because they don't study.",
    idea: "A textbook that teaches you itself. Skip studying, and it chases you with a broom. Still asleep? Water.",
    drawing: { width: 460, ratio: 456 / 461, alt: "A comic: a maths textbook with an angry face wakes a sleeping student, first with a broom, then with a splash of water." },
  },
  {
    id: "magic-swapping-cars",
    title: "Magic Swapping Cars",
    problem: "When two cars crash, both get damaged and people get hurt.",
    idea: "At the moment of a crash, a spell swaps the two cars' places. No damage, and no one is hurt.",
  },
];
