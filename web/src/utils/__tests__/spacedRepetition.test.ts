import { describe, expect, it } from 'vitest';
import { dueCards, nextReview } from '../spacedRepetition';

const NOW = Date.parse('2026-01-01T00:00:00Z');

describe('nextReview', () => {
  it('waits longer each time a card is known, up to three weeks', () => {
    let review = nextReview(undefined, true, NOW);
    const dates = [review.dueAt];
    for (let round = 0; round < 4; round += 1) {
      review = nextReview(review, true, NOW);
      dates.push(review.dueAt);
    }
    expect(dates.map((date) => date.slice(0, 10))).toEqual([
      '2026-01-02',
      '2026-01-04',
      '2026-01-08',
      '2026-01-22',
      '2026-01-22',
    ]);
  });

  it('brings a forgotten card back after ten minutes', () => {
    expect(nextReview({ box: 4, dueAt: '' }, false, NOW)).toEqual({
      box: 1,
      dueAt: '2026-01-01T00:10:00.000Z',
    });
  });
});

describe('dueCards', () => {
  it('puts overdue cards first, then new ones, and hides the rest', () => {
    const cards = ['new', 'later', 'overdue'].map((id) => ({ id }));
    const reviews = {
      later: { box: 2, dueAt: '2026-01-02T00:00:00Z' },
      overdue: { box: 2, dueAt: '2025-12-30T00:00:00Z' },
    };
    expect(dueCards(cards, reviews, NOW).map(({ id }) => id)).toEqual(['overdue', 'new']);
  });
});
