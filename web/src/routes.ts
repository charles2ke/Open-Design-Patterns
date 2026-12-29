export const BEST_PRACTICES_HASH = '#/best-practices';
export const QUIZ_HASH = '#/quiz';
export const BACKEND_BEST_PRACTICES_HASH = '#/best-practices/backend';
export const DATABASE_DESIGN_BEST_PRACTICES_HASH =
  '#/best-practices/database-design';
export const AI_FIRST_BEST_PRACTICES_HASH = '#/best-practices/ai-first';
export const SOLID_PRINCIPLES_HASH = '#/best-practices/solid-principles';
export const ALGORITHMS_DATA_STRUCTURES_HASH = '#/algorithms-data-structures';
export const ALGORITHMS_QUIZ_HASH = '#/quiz/algorithms-data-structures';
export const BEST_PRACTICES_QUIZ_HASH = '#/quiz/best-practices';
export const INTERVIEW_QUESTIONS_HASH = '#/interview-questions';
export const SYSTEM_DESIGN_HASH = '#/system-design';
export const PATTERNS_HASH = '#/patterns';
export const PROGRESS_HASH = '#/progress';

export type Page =
  | 'index'
  | 'pattern'
  | 'best-practices'
  | 'quiz'
  | 'algorithms-quiz'
  | 'best-practices-quiz'
  | 'algorithms-data-structures'
  | 'interview-questions'
  | 'system-design'
  | 'progress';

export interface Route {
  page: Page;
  /** Set on detail pages only. */
  slug: string | null;
}

interface RouteRule {
  hash: string;
  page: Page;
  /** Also matches everything below the hash, such as `#/best-practices/backend`. */
  isPrefix?: boolean;
}

/** The first match wins, so specific hashes come before the prefixes that contain them. */
const ROUTE_RULES: RouteRule[] = [
  { hash: ALGORITHMS_QUIZ_HASH, page: 'algorithms-quiz' },
  { hash: BEST_PRACTICES_QUIZ_HASH, page: 'best-practices-quiz' },
  { hash: QUIZ_HASH, page: 'quiz', isPrefix: true },
  { hash: BEST_PRACTICES_HASH, page: 'best-practices', isPrefix: true },
  { hash: ALGORITHMS_DATA_STRUCTURES_HASH, page: 'algorithms-data-structures', isPrefix: true },
  { hash: INTERVIEW_QUESTIONS_HASH, page: 'interview-questions' },
  { hash: PROGRESS_HASH, page: 'progress' },
];

/** Decides which page a hash shows. Unknown hashes show the index. */
export function resolveRoute(hash: string): Route {
  const patternSlug = patternSlugFromHash(hash);
  if (patternSlug !== null) {
    return { page: 'pattern', slug: patternSlug };
  }
  if (isSystemDesignHash(hash)) {
    return { page: 'system-design', slug: null };
  }
  const rule = ROUTE_RULES.find(
    (candidate) =>
      hash === candidate.hash ||
      (candidate.isPrefix === true && hash.startsWith(`${candidate.hash}/`)),
  );
  return { page: rule?.page ?? 'index', slug: null };
}

/** Hash for a single pattern's detail page. */
export function patternDetailHash(slug: string): string {
  return `${PATTERNS_HASH}/${slug}`;
}

/** Extracts the pattern slug from a detail page hash, if present. */
export function patternSlugFromHash(hash: string): string | null {
  if (!hash.startsWith(`${PATTERNS_HASH}/`)) {
    return null;
  }
  const slug = hash.slice(`${PATTERNS_HASH}/`.length).split('?')[0];
  return slug === '' ? null : slug;
}

export interface IndexFilters {
  query: string;
  category: string;
}

/**
 * True for hashes that address the index page itself (`''`, `'#'`, `'#/'` or
 * `'#/?q=...'`). In-page anchors such as `#pattern-observer` and other routes
 * are not index hashes and must not be read as filter state.
 */
export function isIndexHash(hash: string): boolean {
  if (hash === '' || hash === '#' || hash === '#/') {
    return true;
  }
  return hash.startsWith('#/?');
}

function hashQueryParams(hash: string): URLSearchParams {
  const queryStart = hash.indexOf('?');
  return new URLSearchParams(queryStart === -1 ? '' : hash.slice(queryStart + 1));
}

/** Reads the deep-linkable search/category filters from the index hash. */
export function parseIndexFilters(hash: string): IndexFilters {
  const params = hashQueryParams(hash);
  return {
    query: params.get('q') ?? '',
    category: params.get('category') ?? 'All',
  };
}

/** Builds an index hash that restores the given filters when opened. */
export function buildIndexHash(filters: IndexFilters): string {
  const params = new URLSearchParams();
  if (filters.query.trim() !== '') {
    params.set('q', filters.query);
  }
  if (filters.category !== 'All') {
    params.set('category', filters.category);
  }
  const search = params.toString();
  return search === '' ? '#/' : `#/?${search}`;
}

export interface SystemDesignFilters {
  difficulty: string;
  company: string;
}

/** True for the system design page, with or without filters (`#/system-design?difficulty=Hard`). */
export function isSystemDesignHash(hash: string): boolean {
  return hash === SYSTEM_DESIGN_HASH || hash.startsWith(`${SYSTEM_DESIGN_HASH}?`);
}

/** Reads the deep-linkable difficulty/company filters from the system design hash. */
export function parseSystemDesignFilters(hash: string): SystemDesignFilters {
  const params = hashQueryParams(hash);
  return {
    difficulty: params.get('difficulty') ?? 'All',
    company: params.get('company') ?? 'All',
  };
}

/** Builds a system design hash that restores the given filters when opened. */
export function buildSystemDesignHash(filters: SystemDesignFilters): string {
  const params = new URLSearchParams();
  if (filters.difficulty !== 'All') {
    params.set('difficulty', filters.difficulty);
  }
  if (filters.company !== 'All') {
    params.set('company', filters.company);
  }
  const search = params.toString();
  return search === '' ? SYSTEM_DESIGN_HASH : `${SYSTEM_DESIGN_HASH}?${search}`;
}
