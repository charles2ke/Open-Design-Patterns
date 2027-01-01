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
export const ARCHITECTURE_HASH = '#/architecture';
export const CODE_SMELLS_HASH = '#/code-smells';
export const REFACTORING_HASH = '#/refactoring';
export const PATTERN_MAP_HASH = '#/pattern-map';
export const FLASHCARDS_HASH = '#/flashcards';
export const CHEAT_SHEET_HASH = '#/cheat-sheet';

/** Catalogues with an overview page and one page per entry. */
export type CatalogPage = 'architecture' | 'code-smells' | 'refactoring';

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
  | 'progress'
  | 'pattern-map'
  | 'flashcards'
  | 'cheat-sheet'
  | CatalogPage;

export interface Route {
  page: Page;
  /** Set on detail pages only. Null on the overview of a catalogue. */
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
  { hash: PATTERN_MAP_HASH, page: 'pattern-map' },
  { hash: FLASHCARDS_HASH, page: 'flashcards' },
  { hash: CHEAT_SHEET_HASH, page: 'cheat-sheet' },
];

const CATALOG_PAGES: CatalogPage[] = ['architecture', 'code-smells', 'refactoring'];

/** The part of the hash after `base/`, without its query. */
function slugBelow(base: string, hash: string): string | null {
  return hash.startsWith(`${base}/`) ? hash.slice(base.length + 1).split('?')[0] || null : null;
}

/** Decides which page a hash shows. Unknown hashes show the index. */
export function resolveRoute(hash: string): Route {
  const patternSlug = patternSlugFromHash(hash);
  if (patternSlug !== null) {
    return { page: 'pattern', slug: patternSlug };
  }
  const catalog = CATALOG_PAGES.find(
    (page) => hash === `#/${page}` || hash.startsWith(`#/${page}/`),
  );
  if (catalog) {
    return { page: catalog, slug: slugBelow(`#/${catalog}`, hash) };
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
  return slugBelow(PATTERNS_HASH, hash);
}

export interface IndexFilters {
  query: string;
  category: string;
  level?: string;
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
    level: params.get('level') ?? undefined,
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
  if (filters.level !== undefined) {
    params.set('level', filters.level);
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
