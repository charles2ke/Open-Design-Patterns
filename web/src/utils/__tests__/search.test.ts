import { describe, expect, it } from 'vitest';
import { patterns } from '../../data/patterns';
import { topics } from '../../data/topics';
import { filterPatterns } from '../filterPatterns';
import { searchTopics } from '../searchTopics';

function names(query: string): string[] {
  return filterPatterns(patterns, query, 'All').map(({ name }) => name);
}

describe('search', () => {
  it.each([
    ['obsrver', 'Observer'],
    ['fasade', 'Facade'],
    ['Decorater', 'Decorator'],
    ['responsability', 'Chain of Responsibility'],
  ])('finds the pattern behind the typo "%s"', (typo, name) => {
    expect(names(typo)).toEqual([name]);
  });

  it('does not guess when something matches exactly', () => {
    expect(names('state')).toContain('State');
    expect(names('state')).not.toContain('Strategy');
  });

  it('does not guess from very short words', () => {
    expect(names('xyz')).toEqual([]);
  });

  it('filters by level', () => {
    const advanced = filterPatterns(patterns, '', 'Behavioral', 'Advanced');
    expect(advanced.map(({ name }) => name)).toEqual(['Interpreter', 'Mediator', 'Visitor']);
  });

  it('searches topics by name, summary and signs', () => {
    expect(searchTopics(topics, 'circut breaker').map(({ key }) => key)).toEqual([
      'architecture/circuit-breaker',
    ]);
  });
});
