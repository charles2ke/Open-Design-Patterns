import { lazy, Suspense } from 'react';
import { patterns as allPatterns } from '../data/patterns';
import { CategoryFilterBar } from '../components/CategoryFilterBar';
import { FilterButtonGroup } from '../components/FilterButtonGroup';
import { Header } from '../components/Header';
import { PatternList } from '../components/PatternList';
import { SearchBar } from '../components/SearchBar';
import { TableOfContents } from '../components/TableOfContents';
import { Text } from '../components/Text';
import { PATTERN_LEVELS } from '../data/pattern-levels';
import { usePatternFilter } from '../hooks/usePatternFilter';
import type { Pattern } from '../types/pattern';
import { ANY_LEVEL } from '../utils/filterPatterns';

// The other catalogues load only once someone searches.
const OtherSectionResults = lazy(() =>
  import('../components/OtherSectionResults').then((module) => ({
    default: module.OtherSectionResults,
  })),
);

const LEVEL_OPTIONS = [ANY_LEVEL, ...PATTERN_LEVELS] as const;

interface IndexPageProps {
  /** Injectable for tests; defaults to the full GoF catalog. */
  source?: Pattern[];
}

export function IndexPage({ source = allPatterns }: IndexPageProps) {
  const { query, category, level, visiblePatterns, setQuery, setCategory, setLevel, reset } =
    usePatternFilter(source);

  return (
    <main className="index-page">
      <Header
        title="Design Patterns"
        subtitle="Design patterns, best practices, and a quiz for engineers."
      />
      <p>
        <a
          className="page-link"
          href="#/best-practices"
          aria-label="Open best practices tab"
        >
          Best Practices
        </a>{' '}
        <a
          className="page-link"
          href="#/algorithms-data-structures"
          aria-label="Open algorithms and data structures tab"
        >
          Algorithms &amp; Data Structures
        </a>
      </p>
      <TableOfContents patterns={visiblePatterns} />
      <SearchBar value={query} onChange={setQuery} />
      <CategoryFilterBar value={category} onChange={setCategory} />
      <FilterButtonGroup
        label={<Text id="search.level" />}
        options={LEVEL_OPTIONS}
        value={level}
        onChange={setLevel}
      />
      <p className="index-page__count" role="status">
        <Text
          id="index.count"
          values={{ visible: visiblePatterns.length, total: source.length }}
        />
      </p>
      <PatternList patterns={visiblePatterns} onReset={reset} />
      {query.trim() === '' ? null : (
        <Suspense fallback={null}>
          <OtherSectionResults query={query} />
        </Suspense>
      )}
    </main>
  );
}
