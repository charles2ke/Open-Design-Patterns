import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EMPTY_PROGRESS,
  getProgress,
  recordQuizResult,
  toggleBookmark,
  toggleCompleted,
} from '../../progress/progress';
import { ProgressPage } from '../ProgressPage';

describe('ProgressPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('explains how to start when nothing is saved', () => {
    render(<ProgressPage />);

    expect(screen.getByText('Design Patterns: 0 of 23')).toBeInTheDocument();
    expect(screen.getByText(/No bookmarks yet/)).toBeInTheDocument();
    expect(screen.getByText('No finished quizzes yet.')).toBeInTheDocument();
  });

  it('shows learned counts, bookmarks and quiz results, newest first', () => {
    toggleCompleted('patterns/observer');
    toggleBookmark('patterns/state');
    toggleBookmark('patterns/removed-topic');
    const quiz = { quiz: 'patterns', total: 15 } as const;
    recordQuizResult({ ...quiz, outcome: 'lost', correct: 3, finishedAt: '2026-01-01T00:00:00Z' });
    recordQuizResult({ ...quiz, outcome: 'won', correct: 15, finishedAt: '2026-01-02T00:00:00Z' });
    render(<ProgressPage />);

    expect(screen.getByText('Design Patterns: 1 of 23')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'State' })).toHaveAttribute('href', '#/patterns/state');
    expect(screen.queryByText(/removed-topic/)).not.toBeInTheDocument();
    expect(
      screen.getByText('Design patterns quiz: best score 15, games played: 2'),
    ).toBeInTheDocument();
    expect(screen.getByText('Algorithms quiz: not played')).toBeInTheDocument();
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows[1]).toHaveTextContent('15 of 15Won');
    expect(rows[2]).toHaveTextContent('3 of 15Wrong answer');
  });

  it('warns when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<ProgressPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(/blocking storage/);
  });

  it('probes storage only once on mount', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    render(<ProgressPage />);

    expect(setItem).toHaveBeenCalledTimes(1);
  });

  it('asks before resetting', async () => {
    const user = userEvent.setup();
    toggleBookmark('patterns/state');
    render(<ProgressPage />);

    await user.click(screen.getByRole('button', { name: 'Reset progress' }));
    expect(screen.getByRole('button', { name: 'Keep my progress' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Keep my progress' }));
    expect(screen.getByRole('button', { name: 'Reset progress' })).toHaveFocus();
    expect(getProgress().bookmarks).toEqual(['patterns/state']);

    await user.click(screen.getByRole('button', { name: 'Reset progress' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete all progress' }));
    expect(getProgress()).toEqual(EMPTY_PROGRESS);
    expect(screen.getByRole('button', { name: 'Reset progress' })).toHaveFocus();
    expect(screen.getByText('Progress reset.')).toBeInTheDocument();
  });

  it('exports a file that can be imported again', async () => {
    const user = userEvent.setup();
    let exported = new Blob();
    URL.createObjectURL = (blob) => {
      exported = blob as Blob;
      return 'blob:export';
    };
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    toggleBookmark('patterns/state');
    const saved = getProgress();
    render(<ProgressPage />);

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Export progress' }));
    expect(click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.runOnlyPendingTimers();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:export');
    vi.useRealTimers();
    toggleBookmark('patterns/state');
    await user.upload(
      screen.getByLabelText(/Import an exported file/),
      new File([exported], 'progress.json', { type: 'application/json' }),
    );

    expect(await screen.findByText('Progress imported.')).toBeInTheDocument();
    expect(getProgress()).toEqual(saved);
  });

  it('keeps existing progress when the file is not an export', async () => {
    const user = userEvent.setup();
    toggleBookmark('patterns/state');
    render(<ProgressPage />);
    const input = screen.getByLabelText(/Import an exported file/);

    fireEvent.change(input, { target: { files: [] } });
    await user.upload(input, new File(['{"hello":1}'], 'other.json', { type: 'application/json' }));

    expect(await screen.findByText(/Nothing was changed/)).toBeInTheDocument();
    expect(getProgress().bookmarks).toEqual(['patterns/state']);
  });

  it('warns when imported progress cannot be saved', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    render(<ProgressPage />);
    const input = screen.getByLabelText(/Import an exported file/);
    const imported = { ...EMPTY_PROGRESS, bookmarks: ['patterns/state'] };

    await user.upload(
      input,
      new File([JSON.stringify(imported)], 'progress.json', { type: 'application/json' }),
    );

    expect(
      await screen.findByText(/Progress imported for this visit, but could not be saved/),
    ).toBeInTheDocument();
  });

  it('warns when reset cannot clear the stored progress', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    render(<ProgressPage />);

    await user.click(screen.getByRole('button', { name: 'Reset progress' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete all progress' }));

    expect(
      screen.getByText(/saved data could not be cleared and may return after reload/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset progress' })).toHaveFocus();
  });
});
