import type { FlashcardReview } from '../progress/progress';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

/** Wait before a card returns, by box. A known card moves up one box, a forgotten one to the first. */
const INTERVALS = [10 * MINUTE, DAY, 3 * DAY, 7 * DAY, 21 * DAY];

export function nextReview(
  previous: FlashcardReview | undefined,
  isKnown: boolean,
  now: number,
): FlashcardReview {
  const box = isKnown ? Math.min((previous?.box ?? 1) + 1, INTERVALS.length) : 1;
  return { box, dueAt: new Date(now + INTERVALS[box - 1]).toISOString() };
}

/** Cards to study now: overdue ones first, oldest first, then cards never seen. */
export function dueCards<T extends { id: string }>(
  cards: T[],
  reviews: Record<string, FlashcardReview>,
  now: number,
): T[] {
  const dueAt = ({ id }: T) => (id in reviews ? Date.parse(reviews[id].dueAt) : now);
  return cards.filter((card) => dueAt(card) <= now).sort((a, b) => dueAt(a) - dueAt(b));
}
