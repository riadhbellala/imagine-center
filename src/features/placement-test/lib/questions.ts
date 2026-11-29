import type { CefrLevel } from '@/lib/types';

/** Levels covered by the 10-question English placement test. */
export type TestLevel = Extract<CefrLevel, 'A1' | 'A2' | 'B1' | 'B2' | 'C1'>;
export type Skill = 'grammar' | 'vocabulary' | 'reading';

export interface Question {
  id: string;
  level: TestLevel;
  skill: Skill;
  /** Short reading passage (≤ 60 words), shown above the prompt. */
  passage?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

/**
 * Original question bank (English). Two questions per level, difficulty rising A1 → C1.
 * Skills: 4 grammar · 4 vocabulary · 2 reading (B1 and C1).
 */
export const QUESTIONS: Question[] = [
  {
    id: 'a1-grammar',
    level: 'A1',
    skill: 'grammar',
    prompt: 'She ___ a teacher at the language school.',
    options: ['are', 'is', 'am', 'be'],
    correctIndex: 1,
  },
  {
    id: 'a1-vocabulary',
    level: 'A1',
    skill: 'vocabulary',
    prompt: 'I drink a cup of ___ every morning before class.',
    options: ['coffee', 'chair', 'window', 'pencil'],
    correctIndex: 0,
  },
  {
    id: 'a2-grammar',
    level: 'A2',
    skill: 'grammar',
    prompt: 'Last summer we ___ to Istanbul for two weeks.',
    options: ['go', 'have gone', 'went', 'are going'],
    correctIndex: 2,
  },
  {
    id: 'a2-vocabulary',
    level: 'A2',
    skill: 'vocabulary',
    prompt: 'The flight was not cheap at all. In fact, it was very ___.',
    options: ['expensive', 'empty', 'early', 'easy'],
    correctIndex: 0,
  },
  {
    id: 'b1-reading',
    level: 'B1',
    skill: 'reading',
    passage:
      'Leila had planned to study in Berlin, but her application arrived after the deadline. Instead of waiting for a whole year, she enrolled in an intensive German course, passed her exam in the spring and applied again. This time she was accepted.',
    prompt: 'Why did Leila take a German course?',
    options: [
      'The university asked every student to take one.',
      'She had missed the deadline and wanted to use the year well.',
      'She had failed her first language exam.',
      'Her course in Berlin was cancelled.',
    ],
    correctIndex: 1,
  },
  {
    id: 'b1-grammar',
    level: 'B1',
    skill: 'grammar',
    prompt: 'If I ___ more free time, I would join the evening class.',
    options: ['have', 'had', 'will have', 'would have'],
    correctIndex: 1,
  },
  {
    id: 'b2-vocabulary',
    level: 'B2',
    skill: 'vocabulary',
    prompt: 'The new timetable will ___ effect from next Monday.',
    options: ['take', 'make', 'do', 'give'],
    correctIndex: 0,
  },
  {
    id: 'b2-grammar',
    level: 'B2',
    skill: 'grammar',
    prompt: 'Hardly ___ the interview when the phone rang with an offer.',
    options: ['she had finished', 'had she finished', 'she finished', 'did she finished'],
    correctIndex: 1,
  },
  {
    id: 'c1-reading',
    level: 'C1',
    skill: 'reading',
    passage:
      'Fluency is often mistaken for speed. Yet the most persuasive speakers are rarely the fastest: they pause, choose the precise word and let silence do part of the work. Learners who chase speed tend to sacrifice accuracy, whereas those who cultivate precision usually find that speed follows on its own.',
    prompt: 'What does the writer suggest?',
    options: [
      'Speaking quickly is the clearest sign of fluency.',
      'Pauses weaken a persuasive speech.',
      'Working on precision tends to bring speed with it.',
      'Advanced learners should value speed over accuracy.',
    ],
    correctIndex: 2,
  },
  {
    id: 'c1-vocabulary',
    level: 'C1',
    skill: 'vocabulary',
    prompt: 'Her argument was so ___ that even the sceptics on the panel were won over.',
    options: ['compelling', 'complacent', 'compulsory', 'comprehensive'],
    correctIndex: 0,
  },
];
