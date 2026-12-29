import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CheatSheetPage } from '../CheatSheetPage';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CheatSheetPage', () => {
  it('summarises every pattern in one table per group', () => {
    render(<CheatSheetPage />);

    const rows = screen.getAllByRole('table').map((table) => within(table).getAllByRole('row').length - 1);
    expect(rows).toEqual([5, 7, 11, 8]);
    const guide = screen.getByText('There must be exactly one instance').closest('div')!;
    expect(within(guide).getByText('Singleton')).toBeInTheDocument();
  });

  it('opens the print dialog', async () => {
    const print = vi.fn();
    vi.stubGlobal('print', print);
    render(<CheatSheetPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Print or save as PDF' }));
    expect(print).toHaveBeenCalledOnce();
  });
});
