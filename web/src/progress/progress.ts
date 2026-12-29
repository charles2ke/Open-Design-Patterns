import { useSyncExternalStore } from 'react';
import { createPersistentStore } from '../utils/persistentStore';

export const PROGRESS_STORAGE_KEY = 'design-bible-progress';

export const QUIZZES = {
  patterns: 'Design patterns quiz',
  algorithms: 'Algorithms quiz',
  'best-practices': 'Best practices quiz',
} as const;

export type QuizId = keyof typeof QUIZZES;

export const QUIZ_OUTCOMES = {
  won: 'Won',
  lost: 'Wrong answer',
  timeout: 'Ran out of time',
} as const;

export type QuizOutcome = keyof typeof QUIZ_OUTCOMES;

export interface QuizResult {
  quiz: QuizId;
  outcome: QuizOutcome;
  correct: number;
  total: number;
  /** ISO timestamp. */
  finishedAt: string;
}

export interface FlashcardReview {
  /** Leitner box, 1 (new or forgotten) to 5 (well known). */
  box: number;
  /** ISO timestamp from which the card should be shown again. */
  dueAt: string;
}

/** Topic keys are `<section>/<slug>`, such as `patterns/observer`. */
export interface Progress {
  version: 1;
  bookmarks: string[];
  completed: string[];
  quizResults: QuizResult[];
  flashcards: Record<string, FlashcardReview>;
}

export const EMPTY_PROGRESS: Progress = {
  version: 1,
  bookmarks: [],
  completed: [],
  quizResults: [],
  flashcards: {},
};

const MAX_QUIZ_RESULTS = 200;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isDate(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isIntegerBetween(value: unknown, min: number, max: number): boolean {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

function isQuizResult(value: unknown): value is QuizResult {
  return (
    isRecord(value) &&
    typeof value.quiz === 'string' &&
    Object.hasOwn(QUIZZES, value.quiz) &&
    typeof value.outcome === 'string' &&
    Object.hasOwn(QUIZ_OUTCOMES, value.outcome) &&
    isIntegerBetween(value.total, 1, 1000) &&
    isIntegerBetween(value.correct, 0, value.total as number) &&
    isDate(value.finishedAt)
  );
}

function isFlashcardReview(value: unknown): value is FlashcardReview {
  return isRecord(value) && isIntegerBetween(value.box, 1, 5) && isDate(value.dueAt);
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Reads exported or stored progress. Returns null when it is not valid progress data. */
export function parseProgress(text: string | null): Progress | null {
  const data = text === null ? null : parseJson(text);
  if (
    !isRecord(data) ||
    data.version !== 1 ||
    !isStringArray(data.bookmarks) ||
    !isStringArray(data.completed) ||
    !Array.isArray(data.quizResults) ||
    !data.quizResults.every(isQuizResult) ||
    !isRecord(data.flashcards) ||
    !Object.values(data.flashcards).every(isFlashcardReview)
  ) {
    return null;
  }
  return {
    version: 1,
    bookmarks: [...new Set(data.bookmarks)],
    completed: [...new Set(data.completed)],
    quizResults: data.quizResults.slice(-MAX_QUIZ_RESULTS),
    flashcards: data.flashcards as Record<string, FlashcardReview>,
  };
}

const store = createPersistentStore(
  PROGRESS_STORAGE_KEY,
  (text) => parseProgress(text) ?? EMPTY_PROGRESS,
  (progress) => JSON.stringify(progress),
);

export const getProgress = store.get;
/** Like every change below, returns false when the browser refused to save it. */
export const replaceProgress = store.set;

export function useProgress(): Progress {
  return useSyncExternalStore(store.subscribe, store.get);
}

function toggle(list: string[], key: string): string[] {
  return list.includes(key) ? list.filter((item) => item !== key) : [...list, key];
}

export function toggleBookmark(key: string): boolean {
  const progress = store.get();
  return store.set({ ...progress, bookmarks: toggle(progress.bookmarks, key) });
}

export function toggleCompleted(key: string): boolean {
  const progress = store.get();
  return store.set({ ...progress, completed: toggle(progress.completed, key) });
}

export function recordQuizResult(result: QuizResult): boolean {
  const progress = store.get();
  return store.set({
    ...progress,
    quizResults: [...progress.quizResults, result].slice(-MAX_QUIZ_RESULTS),
  });
}

export function saveFlashcardReview(card: string, review: FlashcardReview): boolean {
  const progress = store.get();
  return store.set({ ...progress, flashcards: { ...progress.flashcards, [card]: review } });
}
