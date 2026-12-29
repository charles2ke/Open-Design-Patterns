import { useCallback, useEffect, useMemo, useState } from 'react';
import { PATTERN_CATEGORIES, type Pattern } from '../types/pattern';
import { PATTERN_LEVELS } from '../data/pattern-levels';
import {
  ANY_LEVEL,
  filterPatterns,
  type CategoryFilter,
  type LevelFilter,
} from '../utils/filterPatterns';
import { buildIndexHash, isIndexHash, parseIndexFilters } from '../routes';
import { useTranslation } from '../i18n/useTranslation';

export interface UsePatternFilterResult {
  query: string;
  category: CategoryFilter;
  level: LevelFilter;
  visiblePatterns: Pattern[];
  setQuery: (query: string) => void;
  setCategory: (category: CategoryFilter) => void;
  setLevel: (level: LevelFilter) => void;
  reset: () => void;
}

interface Filters {
  query: string;
  category: CategoryFilter;
  level: LevelFilter;
}

function toCategoryFilter(value: string): CategoryFilter {
  return PATTERN_CATEGORIES.some((category) => category === value)
    ? (value as CategoryFilter)
    : 'All';
}

function toLevelFilter(value: string | undefined): LevelFilter {
  return PATTERN_LEVELS.find((level) => level === value) ?? ANY_LEVEL;
}

function filtersFromHash(hash: string): Filters {
  const parsed = parseIndexFilters(hash);
  return {
    query: parsed.query,
    category: toCategoryFilter(parsed.category),
    level: toLevelFilter(parsed.level),
  };
}

/**
 * Owns the search/filter state of the index page and mirrors it in the URL
 * hash so filtered views are shareable and survive a reload.
 */
export function usePatternFilter(source: Pattern[]): UsePatternFilterResult {
  const { patternTitle } = useTranslation();
  const [filters, setFilters] = useState<Filters>(() =>
    filtersFromHash(window.location.hash),
  );

  useEffect(() => {
    const handler = () => {
      const hash = window.location.hash;
      // In-page anchors such as `#pattern-observer` are not filter URLs, so
      // jumping to a card must not wipe the active filters.
      if (!isIndexHash(hash)) {
        return;
      }
      setFilters(filtersFromHash(hash));
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  // The updater form keeps batched calls composable instead of overwriting each
  // other with a stale render snapshot.
  const apply = useCallback((update: (current: Filters) => Filters) => {
    setFilters((current) => {
      const next = update(current);
      // replaceState keeps the view shareable without adding a history entry per keystroke.
      window.history.replaceState(
        window.history.state,
        '',
        buildIndexHash({ ...next, level: next.level === ANY_LEVEL ? undefined : next.level }),
      );
      return next;
    });
  }, []);

  const setQuery = useCallback(
    (query: string) => apply((current) => ({ ...current, query })),
    [apply],
  );

  const setCategory = useCallback(
    (category: CategoryFilter) => apply((current) => ({ ...current, category })),
    [apply],
  );

  const setLevel = useCallback(
    (level: LevelFilter) => apply((current) => ({ ...current, level })),
    [apply],
  );

  const reset = useCallback(
    () => apply(() => ({ query: '', category: 'All', level: ANY_LEVEL })),
    [apply],
  );

  const visiblePatterns = useMemo(
    () =>
      filterPatterns(
        source,
        filters.query,
        filters.category,
        filters.level,
        ({ slug, name }) => patternTitle(slug, name),
      ),
    [source, filters, patternTitle],
  );

  return {
    query: filters.query,
    category: filters.category,
    level: filters.level,
    visiblePatterns,
    setQuery,
    setCategory,
    setLevel,
    reset,
  };
}
