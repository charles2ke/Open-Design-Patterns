import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProgressButtons } from '../ProgressButtons';

describe('ProgressButtons', () => {
  it('warns when a bookmark cannot be saved', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    render(<ProgressButtons topic="patterns/observer" />);

    await user.click(screen.getByRole('button', { name: 'Bookmark' }));

    expect(screen.getByRole('status')).toHaveTextContent(
      'This change could not be saved to browser storage and may be lost when you close the page.',
    );
  });

  it('warns when a learned mark cannot be saved', async () => {
    const user = userEvent.setup();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    render(<ProgressButtons topic="patterns/observer" />);

    await user.click(screen.getByRole('button', { name: 'Learned' }));

    expect(screen.getByRole('status')).toHaveTextContent(/could not be saved/);
  });
});
