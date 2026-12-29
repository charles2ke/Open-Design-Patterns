import { describe, expect, it } from 'vitest';
import {
  EMPTY_PROGRESS,
  getProgress,
  parseProgress,
  recordQuizResult,
  saveFlashcardReview,
  toggleBookmark,
  toggleCompleted,
  type QuizResult,
} from '../progress';

const result: QuizResult = {
  quiz: 'patterns',
  outcome: 'lost',
  correct: 3,
  total: 15,
  finishedAt: '2026-01-02T03:04:05.000Z',
};
const review = { box: 2, dueAt: '2026-01-02T03:04:05.000Z' };

describe('progress', () => {
  it('starts empty and falls back to empty when stored data is damaged', () => {
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
    window.localStorage.setItem('design-bible-progress', '{broken');
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
  });

  it('saves bookmarks, learned topics, quiz results and flashcard reviews', () => {
    toggleBookmark('patterns/observer');
    toggleCompleted('patterns/observer');
    toggleCompleted('patterns/state');
    toggleCompleted('patterns/observer');
    recordQuizResult(result);
    saveFlashcardReview('patterns/state', review);

    expect(parseProgress(window.localStorage.getItem('design-bible-progress'))).toEqual({
      version: 1,
      bookmarks: ['patterns/observer'],
      completed: ['patterns/state'],
      quizResults: [result],
      flashcards: { 'patterns/state': review },
    });
  });

  it('drops duplicate topics and keeps only the latest 200 quiz results', () => {
    const quizResults = Array.from({ length: 205 }, (_, index) => ({
      ...result,
      correct: index % 15,
    }));
    const parsed = parseProgress(
      JSON.stringify({ ...EMPTY_PROGRESS, bookmarks: ['a', 'a'], quizResults }),
    );

    expect(parsed?.bookmarks).toEqual(['a']);
    expect(parsed?.quizResults).toHaveLength(200);
    expect(parsed?.quizResults[0].correct).toBe(5);
  });

  it.each([
    ['a list', []],
    ['an unknown version', { version: 2 }],
    ['bookmarks that are not text', { bookmarks: [1] }],
    ['a missing list', { completed: undefined }],
    ['quiz results that are not a list', { quizResults: {} }],
    ['an unknown quiz', { quizResults: [{ ...result, quiz: 'toString' }] }],
    ['a quiz that is not text', { quizResults: [{ ...result, quiz: ['patterns'] }] }],
    [
      'a quiz object with an own toString value',
      { quizResults: [{ ...result, quiz: { toString: null } }] },
    ],
    ['an outcome that is not text', { quizResults: [{ ...result, outcome: ['lost'] }] }],
    ['an unknown outcome', { quizResults: [{ ...result, outcome: 'draw' }] }],
    ['an impossible score', { quizResults: [{ ...result, correct: 16 }] }],
    ['an invalid date', { quizResults: [{ ...result, finishedAt: 'soon' }] }],
    ['flashcards that are a list', { flashcards: [] }],
    ['an unknown flashcard box', { flashcards: { a: { ...review, box: 6 } } }],
  ])('rejects %s', (_name, change) => {
    const data = Array.isArray(change) ? change : { ...EMPTY_PROGRESS, ...change };

    expect(parseProgress(JSON.stringify(data))).toBeNull();
  });
});
