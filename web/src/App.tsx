import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Nav } from './components/Nav';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { AlgorithmsDataStructuresPage } from './pages/AlgorithmsDataStructuresPage';
import { AlgorithmsQuizPage } from './pages/AlgorithmsQuizPage';
import { BestPracticesPage } from './pages/BestPracticesPage';
import { BestPracticesQuizPage } from './pages/BestPracticesQuizPage';
import { IndexPage } from './pages/IndexPage';
import { InterviewQuestionsPage } from './pages/InterviewQuestionsPage';
import { QuizPage } from './pages/QuizPage';
import { resolveRoute, type Page } from './routes';

// Pages with a lot of content ship in their own chunks that load on first visit.
const PatternDetailPage = lazy(() =>
  import('./pages/PatternDetailPage').then((module) => ({ default: module.PatternDetailPage })),
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((module) => ({ default: module.ProgressPage })),
);
const SystemDesignPage = lazy(() =>
  import('./pages/SystemDesignPage').then((module) => ({ default: module.SystemDesignPage })),
);
const PatternMapPage = lazy(() =>
  import('./pages/PatternMapPage').then((module) => ({ default: module.PatternMapPage })),
);
const FlashcardsPage = lazy(() =>
  import('./pages/FlashcardsPage').then((module) => ({ default: module.FlashcardsPage })),
);
const CheatSheetPage = lazy(() =>
  import('./pages/CheatSheetPage').then((module) => ({ default: module.CheatSheetPage })),
);
const TopicPage = lazy(() =>
  import('./pages/TopicPage').then((module) => ({ default: module.TopicPage })),
);

const PAGES: Record<Page, (slug: string) => ReactNode> = {
  index: () => <IndexPage />,
  pattern: (slug) => <PatternDetailPage slug={slug} />,
  'best-practices': () => <BestPracticesPage />,
  quiz: () => <QuizPage />,
  'algorithms-quiz': () => <AlgorithmsQuizPage />,
  'best-practices-quiz': () => <BestPracticesQuizPage />,
  'algorithms-data-structures': () => <AlgorithmsDataStructuresPage />,
  'interview-questions': () => <InterviewQuestionsPage />,
  'system-design': () => <SystemDesignPage />,
  progress: () => <ProgressPage />,
  'pattern-map': () => <PatternMapPage />,
  flashcards: () => <FlashcardsPage />,
  'cheat-sheet': () => <CheatSheetPage />,
  architecture: (slug) => <TopicPage section="architecture" slug={slug} />,
  'code-smells': (slug) => <TopicPage section="code-smells" slug={slug} />,
  refactoring: (slug) => <TopicPage section="refactoring" slug={slug} />,
};

function useHashRoute() {
  const [route, setRoute] = useState(() => resolveRoute(window.location.hash));
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const handler = () => {
      setRoute(resolveRoute(window.location.hash));
      setHash(window.location.hash);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  return { ...route, hash };
}

/**
 * Following a link to another page starts at the top. History entries are marked once shown, so
 * Back and Forward keep the position the browser restores.
 */
function useScrollToTop(routeKey: string, hash: string) {
  const previousKey = useRef(routeKey);

  useEffect(() => {
    if (previousKey.current !== routeKey && window.history.state === null) {
      window.scrollTo(0, 0);
    }
    previousKey.current = routeKey;
    window.history.replaceState({ visited: true }, '');
  }, [hash, routeKey]);
}

export function App() {
  const { page, slug, hash } = useHashRoute();
  const routeKey = `${page}/${slug ?? ''}`;
  useScrollToTop(routeKey, hash);

  return (
    <>
      <Nav currentPage={page === 'pattern' ? 'index' : page} />
      <div className="app-content">
        <RouteErrorBoundary key={routeKey}>
          <Suspense
            fallback={
              <main className="route-status">
                <p role="status">
                  {page === 'system-design' ? 'Loading system design questions…' : 'Loading…'}
                </p>
              </main>
            }
          >
            {PAGES[page](slug ?? '')}
          </Suspense>
        </RouteErrorBoundary>
      </div>
      <SiteFooter />
    </>
  );
}
