'use client';

import { useEffect, useReducer } from 'react';

export type Phase = 'intro' | 'question' | 'result';

export interface TestState {
  phase: Phase;
  /** Current question index. */
  index: number;
  answers: Array<number | null>;
  /** +1 forward, −1 backward — drives direction-aware transitions. */
  direction: 1 | -1;
  /** ISO timestamp, set when the result is reached. */
  completedAt: string | null;
}

export type TestAction =
  | { type: 'START' }
  | { type: 'ANSWER'; option: number }
  | { type: 'NEXT' }
  | { type: 'BACK' }
  | { type: 'RESTART' }
  | { type: 'HYDRATE'; state: TestState };

export function initialState(total: number): TestState {
  return {
    phase: 'intro',
    index: 0,
    answers: Array.from({ length: total }, () => null),
    direction: 1,
    completedAt: null,
  };
}

export function testReducer(state: TestState, action: TestAction): TestState {
  const total = state.answers.length;
  switch (action.type) {
    case 'START':
      return { ...state, phase: 'question', direction: 1 };
    case 'ANSWER': {
      if (state.phase !== 'question') return state;
      const answers = [...state.answers];
      answers[state.index] = action.option;
      return { ...state, answers };
    }
    case 'NEXT':
      if (state.phase !== 'question' || state.answers[state.index] == null) return state;
      if (state.index >= total - 1) {
        return { ...state, phase: 'result', direction: 1, completedAt: new Date().toISOString() };
      }
      return { ...state, index: state.index + 1, direction: 1 };
    case 'BACK':
      if (state.phase !== 'question') return state;
      // From the first question, "Retour" returns to the intro (answers are kept).
      if (state.index === 0) return { ...state, phase: 'intro', direction: -1 };
      return { ...state, index: state.index - 1, direction: -1 };
    case 'RESTART':
      return initialState(total);
    case 'HYDRATE':
      if (action.state.answers.length !== total) return state;
      // A test left mid-way reopens on the intro, which offers "Reprendre" or "Recommencer".
      return action.state.phase === 'question'
        ? { ...action.state, phase: 'intro', direction: 1 }
        : action.state;
    default:
      return state;
  }
}

/** sessionStorage keys. The result key is meant to be read by the dashboard later. */
export const PROGRESS_KEY = 'imagine.placementTest.progress.v1';
export const RESULT_KEY = 'imagine.placementTest.result.v1';

function read<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown): void {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode, blocked): the test still works, it just won't survive a refresh.
  }
}

/** useReducer state machine (intro → question(i) → result), persisted in sessionStorage. */
export function useTestMachine(total: number) {
  const [state, dispatch] = useReducer(testReducer, total, initialState);

  // Restore after mount (server render always starts at the intro).
  useEffect(() => {
    const saved = read<TestState>(PROGRESS_KEY);
    if (saved) dispatch({ type: 'HYDRATE', state: saved });
  }, []);

  useEffect(() => {
    write(
      PROGRESS_KEY,
      state.phase === 'intro' && state.answers.every((a) => a == null) ? null : state,
    );
  }, [state]);

  return [state, dispatch] as const;
}
