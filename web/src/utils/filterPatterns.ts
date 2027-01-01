import { patternLevel, type PatternLevel } from '../data/pattern-levels';
import type { Pattern, PatternCategory } from '../types/pattern';
import { includesQuery, search } from './search';

export type CategoryFilter = PatternCategory | 'All';

export const ANY_LEVEL = 'Any level';

export type LevelFilter = PatternLevel | typeof ANY_LEVEL;

/** Case-insensitive match of the query against a pattern's text fields. */
export function matchesQuery(
  pattern: Pattern,
  query: string,
  localizedName = pattern.name,
): boolean {
  return includesQuery(
    [pattern.name, localizedName, pattern.intent, pattern.useWhen, pattern.category],
    query,
  );
}

/** Filters patterns by category, level and free-text query. */
export function filterPatterns(
  source: Pattern[],
  query: string,
  category: CategoryFilter,
  level: LevelFilter = ANY_LEVEL,
  localizedName: (pattern: Pattern) => string = ({ name }) => name,
): Pattern[] {
  const candidates = source.filter(
    (pattern) =>
      (category === 'All' || pattern.category === category) &&
      (level === ANY_LEVEL || patternLevel(pattern.slug) === level),
  );
  return search(
    candidates,
    query,
    (pattern, text) => matchesQuery(pattern, text, localizedName(pattern)),
    (pattern) => [pattern.name, localizedName(pattern)],
  );
}

/** Counts how many patterns belong to each category. */
export function countByCategory(
  source: Pattern[],
): Record<PatternCategory, number> {
  return source.reduce(
    (acc, pattern) => {
      acc[pattern.category] += 1;
      return acc;
    },
    { Creational: 0, Structural: 0, Behavioral: 0 } as Record<
      PatternCategory,
      number
    >,
  );
}
