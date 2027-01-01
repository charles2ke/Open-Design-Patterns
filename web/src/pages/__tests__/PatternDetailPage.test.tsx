import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PatternDetailPage } from '../PatternDetailPage';
import { findPatternDetail } from '../../data/pattern-details';
import { findPatternGuide } from '../../data/pattern-guides';
import { getProgress } from '../../progress/progress';

const examplesMock = vi.hoisted(() => ({ hideSnippets: false }));

vi.mock('../../data/pattern-examples', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../data/pattern-examples')>();
  return {
    ...actual,
    findPatternExample: (slug: string) =>
      examplesMock.hideSnippets ? undefined : actual.findPatternExample(slug),
  };
});

describe('PatternDetailPage', () => {
  afterEach(() => {
    examplesMock.hideSnippets = false;
  });

  it('renders the deep dive for a known pattern', () => {
    const detail = findPatternDetail('observer');
    render(<PatternDetailPage slug="observer" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Observer',
    );
    expect(screen.getByText('Behavioral')).toBeInTheDocument();
    expect(screen.getByText(detail!.whenNotToUse)).toBeInTheDocument();
    expect(screen.getByText(detail!.realWorld)).toBeInTheDocument();
    for (const participant of detail!.participants) {
      expect(screen.getByText(participant.role)).toBeInTheDocument();
    }
    for (const item of [...detail!.pros, ...detail!.cons, ...detail!.pitfalls]) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
  });

  it('explains the problem, structure, steps and open source uses', () => {
    const guide = findPatternGuide('observer')!;
    render(<PatternDetailPage slug="observer" />);

    const section = (name: string) => within(screen.getByRole('region', { name }));
    expect(section('Problem and solution').getByText(guide.problem)).toBeInTheDocument();
    expect(section('Structure').getByRole('img')).toHaveAccessibleName(/observer/i);
    expect(section('Structure').getAllByRole('listitem')).toHaveLength(
      guide.structure.links.length,
    );
    expect(section('How to implement it').getAllByRole('listitem')).toHaveLength(
      guide.steps.length,
    );
    expect(section('Seen in open source').getAllByRole('link')[0]).toHaveAttribute(
      'href',
      guide.caseStudies[0].url,
    );
  });

  it('jumps from the pitfalls to the misuse section, which links to better patterns', async () => {
    render(<PatternDetailPage slug="observer" />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Common misuse and what to do instead' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Common misuse and what to do instead' }),
    ).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Compare with Mediator' })).toHaveAttribute(
      'href',
      '#/patterns/mediator',
    );
  });

  it('bookmarks a pattern and marks it as learned', async () => {
    render(<PatternDetailPage slug="observer" />);
    const bookmark = screen.getByRole('button', { name: 'Bookmark' });
    const learned = screen.getByRole('button', { name: 'Learned' });

    await userEvent.click(bookmark);
    await userEvent.click(learned);

    expect(bookmark).toHaveAttribute('aria-pressed', 'true');
    expect(learned).toHaveAttribute('aria-pressed', 'true');
    expect(getProgress()).toMatchObject({
      bookmarks: ['patterns/observer'],
      completed: ['patterns/observer'],
    });

    await userEvent.click(bookmark);
    expect(getProgress().bookmarks).toEqual([]);
  });

  it('links to related patterns', () => {
    render(<PatternDetailPage slug="observer" />);

    expect(screen.getByRole('link', { name: 'Mediator' })).toHaveAttribute(
      'href',
      '#/patterns/mediator',
    );
  });

  it('renders code examples when snippets exist', () => {
    render(<PatternDetailPage slug="observer" />);

    expect(
      screen.getByRole('heading', { name: 'Code examples' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });

  it('omits the examples section for patterns without snippets', () => {
    examplesMock.hideSnippets = true;
    render(<PatternDetailPage slug="singleton" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Singleton',
    );
    expect(
      screen.queryByRole('heading', { name: 'Code examples' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
  });

  it('shows a not-found message for unknown slugs', () => {
    render(<PatternDetailPage slug="not-a-pattern" />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Pattern not found',
    );
    expect(
      screen.getByRole('link', { name: 'Back to all patterns' }),
    ).toHaveAttribute('href', '#/');
  });

  it('shows a not-found message when detail content is missing', () => {
    render(
      <PatternDetailPage
        slug="ghost"
        source={[
          {
            id: 99,
            slug: 'ghost',
            name: 'Ghost',
            category: 'Structural',
            intent: 'Intent',
            useWhen: 'Use when',
            flow: ['One'],
          },
        ]}
      />,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Pattern not found',
    );
  });

  it('skips related patterns missing from the catalog', () => {
    render(
      <PatternDetailPage
        slug="observer"
        source={[
          {
            id: 19,
            slug: 'observer',
            name: 'Observer',
            category: 'Behavioral',
            intent: 'Intent',
            useWhen: 'Use when',
            flow: ['One'],
          },
        ]}
      />,
    );

    expect(screen.queryByRole('link', { name: 'Mediator' })).toBeNull();
  });
});
