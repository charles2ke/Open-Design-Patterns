import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DECKS } from '../../data/flashcards';
import { getProgress } from '../../progress/progress';
import { FlashcardsPage } from '../FlashcardsPage';

function click(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

afterEach(() => {
  vi.useRealTimers();
});

describe('FlashcardsPage', () => {
  it('shows the answer on request and schedules the card', () => {
    render(<FlashcardsPage />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('23 of 23 cards');
    expect(screen.queryByText('Singleton')).not.toBeInTheDocument();

    click('Show answer');
    expect(screen.getByText('Singleton')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Read about Singleton' })).toHaveAttribute(
      'href',
      '#/patterns/singleton',
    );
    click('I knew it');

    expect(getProgress().flashcards['patterns/singleton'].box).toBe(2);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('22 of 23 cards');
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('asks quiz questions with their options', () => {
    render(<FlashcardsPage />);
    click('Show answer');
    click('Quiz questions');

    expect(screen.getByRole('button', { name: 'Show answer' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    click('Show answer');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('says when the next card is due and shows it again after that', () => {
    vi.useFakeTimers({ now: new Date('2026-01-01T12:00:00') });
    render(<FlashcardsPage />);
    click('Architecture');
    for (const { id } of DECKS.Architecture) {
      expect(getProgress().flashcards[id]).toBeUndefined();
      click('Show answer');
      click('I forgot');
    }
    expect(screen.getByText(/The next card is due on Jan 1, 2026, 12:10/)).toBeInTheDocument();

    vi.setSystemTime(new Date('2026-01-01T12:11:00'));
    click('Check again');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('8 of 8 cards');
  });
});
