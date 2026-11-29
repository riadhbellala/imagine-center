import type { Question, Skill, TestLevel } from './questions';

/** Ordered levels tested (lowest → highest). */
export const TEST_LEVELS: readonly TestLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

/** Weight of a correct answer per level (A1 = 1 … C1 = 5). */
export const LEVEL_WEIGHT: Record<TestLevel, number> = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };

export interface SkillScore {
  correct: number;
  total: number;
}

export interface TestResult {
  level: TestLevel;
  /** Weighted score, 0–100. */
  scorePercent: number;
  correctCount: number;
  perSkill: Record<Skill, SkillScore>;
}

/** `answers[i]` is the chosen option index for `questions[i]` (null = unanswered). */
export type Answers = ReadonlyArray<number | null>;

/**
 * Level = the highest level L such that L and every level below it have at least one correct
 * answer. Minimum A1 (even with no correct answer). Pure function — no React, unit-test-ready.
 */
export function computeResult(questions: readonly Question[], answers: Answers): TestResult {
  const perSkill: Record<Skill, SkillScore> = {
    grammar: { correct: 0, total: 0 },
    vocabulary: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
  };
  const correctByLevel: Record<TestLevel, number> = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
  let earned = 0;
  let possible = 0;
  let correctCount = 0;

  questions.forEach((question, index) => {
    const weight = LEVEL_WEIGHT[question.level];
    const correct = answers[index] === question.correctIndex;
    possible += weight;
    perSkill[question.skill].total += 1;
    if (correct) {
      earned += weight;
      correctCount += 1;
      perSkill[question.skill].correct += 1;
      correctByLevel[question.level] += 1;
    }
  });

  let level: TestLevel = 'A1';
  for (const candidate of TEST_LEVELS) {
    if (correctByLevel[candidate] >= 1) level = candidate;
    else break;
  }

  return {
    level,
    scorePercent: possible === 0 ? 0 : Math.round((earned / possible) * 100),
    correctCount,
    perSkill,
  };
}
