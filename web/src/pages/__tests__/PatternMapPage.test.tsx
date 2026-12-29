import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { patterns } from '../../data/patterns';
import { PatternMapPage } from '../PatternMapPage';

function mapNodes() {
  return within(screen.getByRole('group', { name: 'Map of related patterns' })).getAllByRole('link');
}

function activeNodes(): (string | null)[] {
  return mapNodes()
    .filter((node) => node.classList.contains('pattern-map__item--active'))
    .map((node) => node.textContent);
}

describe('PatternMapPage', () => {
  it('links every pattern in the map to its page', () => {
    render(<PatternMapPage />);

    expect(mapNodes().map((node) => node.getAttribute('href'))).toEqual(
      patterns.map(({ slug }) => `#/patterns/${slug}`),
    );
  });

  it('highlights the relations of a pattern on focus and on hover', () => {
    render(<PatternMapPage />);
    const flyweight = mapNodes().find((node) => node.textContent === 'Flyweight')!;

    fireEvent.focus(flyweight);
    expect(activeNodes()).toEqual(['Singleton', 'Composite', 'Flyweight', 'Proxy']);
    fireEvent.blur(flyweight);
    expect(activeNodes()).toEqual([]);

    fireEvent.mouseEnter(flyweight);
    expect(activeNodes()).toContain('Flyweight');
    fireEvent.mouseLeave(flyweight);
    expect(activeNodes()).toEqual([]);
  });

  it('suggests a pattern after a few questions and can go back', async () => {
    const user = userEvent.setup();
    render(<PatternMapPage />);

    await user.click(screen.getByRole('button', { name: 'Behaviour and communication' }));
    await user.click(
      screen.getByRole('button', { name: 'The same task has to be done in different ways' }),
    );
    expect(screen.getByRole('heading', { name: 'What decides which way is used?' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'The current state of the object' }));

    expect(screen.getByRole('heading', { name: 'Try State' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Read about State' })).toHaveAttribute(
      'href',
      '#/patterns/state',
    );

    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { name: 'What decides which way is used?' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Start again' }));
    expect(screen.getByRole('heading', { name: 'What do you need help with?' })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
  });

  it('explains how to tell similar patterns apart', () => {
    render(<PatternMapPage />);
    expect(screen.getByRole('heading', { name: 'Strategy or State?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Adapter or Bridge?' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Adapter or Decorator?' })).toBeInTheDocument();
  });
});
