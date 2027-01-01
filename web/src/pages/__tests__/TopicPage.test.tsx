import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { architecturePatterns } from '../../data/architecture';
import { codeSmells } from '../../data/code-smells';
import { TopicPage } from '../TopicPage';

describe('TopicPage overview', () => {
  it('lists every topic under its group and marks the learned ones', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<TopicPage section="architecture" slug="saga" />);
    await user.click(screen.getByRole('button', { name: 'Learned' }));
    unmount();

    render(<TopicPage section="architecture" slug="" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Architecture Patterns');
    expect(screen.getAllByRole('listitem')).toHaveLength(architecturePatterns.length);
    const saga = screen.getByRole('link', { name: 'Saga' });
    expect(saga).toHaveAttribute('href', '#/architecture/saga');
    expect(within(saga.closest('li')!).getByText('Learned')).toBeInTheDocument();
    expect(screen.getAllByText('Learned')).toHaveLength(1);
  });

  it('searches the section and recovers from an empty result', async () => {
    const user = userEvent.setup();
    render(<TopicPage section="code-smells" slug="" />);

    await user.type(screen.getByLabelText('Search this section'), 'feature envy');
    expect(screen.getByRole('status')).toHaveTextContent(`of ${codeSmells.length} topics`);
    expect(screen.getByRole('link', { name: 'Feature Envy' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('Search this section'), ' zzzzzz');
    expect(screen.getByText('No topics match your search.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(codeSmells.length);
  });
});

describe('TopicPage articles', () => {
  it('shows an architecture pattern with the same sections as a GoF pattern', () => {
    render(<TopicPage section="architecture" slug="circuit-breaker" />);

    const sections = screen.getAllByRole('heading', { level: 2 }).map((item) => item.textContent);
    expect(sections).toEqual([
      'Problem and solution',
      'When to use it',
      'Structure',
      'Visual flow',
      'Participants',
      'Pseudocode',
      'How to implement it',
      'Benefits',
      'Costs',
      'Common pitfalls',
      'Common misuse and what to do instead',
      'Code examples',
      'Seen in open source',
      'Related patterns',
    ]);
    expect(screen.getByRole('link', { name: 'Back to Architecture Patterns' })).toHaveAttribute(
      'href',
      '#/architecture',
    );
  });

  it('shows a smell with code before and after, and its refactorings', () => {
    render(<TopicPage section="code-smells" slug="long-method" />);

    expect(screen.getByRole('heading', { name: 'How to spot it' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Code before' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Code after' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Extract Method' })).toHaveAttribute(
      'href',
      '#/refactoring/extract-method',
    );
  });

  it('links a refactoring back to the smells that call for it', () => {
    render(<TopicPage section="refactoring" slug="extract-method" />);

    expect(screen.getByRole('link', { name: 'Long Method' })).toHaveAttribute(
      'href',
      '#/code-smells/long-method',
    );
  });

  it.each(['architecture', 'code-smells', 'refactoring'] as const)(
    'explains an unknown address in %s',
    (section) => {
      render(<TopicPage section={section} slug="nope" />);
      expect(screen.getByRole('heading', { name: 'Topic not found' })).toBeInTheDocument();
      expect(screen.getByRole('link')).toHaveAttribute('href', `#/${section}`);
    },
  );
});
