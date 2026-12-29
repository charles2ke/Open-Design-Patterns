import { Component, lazy, Suspense, useCallback, useRef, useState, type ReactNode } from 'react';
import {
  EXAMPLE_LANGUAGES,
  type ExampleLanguage,
} from '../data/pattern-examples';
import type { RunnableLanguage } from '../playground/sandbox';
import { loadPreferredLanguage, savePreferredLanguage } from '../utils/preferredLanguage';

const Playground = lazy(() =>
  import('./Playground').then((module) => ({ default: module.Playground })),
);

interface PlaygroundErrorBoundaryProps {
  children: ReactNode;
}

export class PlaygroundErrorBoundary extends Component<
  PlaygroundErrorBoundaryProps,
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="code-examples__error" role="alert">
        <p>The playground could not be loaded.</p>
        <button
          type="button"
          className="button"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      </div>
    );
  }
}

function isRunnable(language: ExampleLanguage): language is RunnableLanguage {
  return language === 'typescript' || language === 'python';
}

/** Not every example exists in every language. */
export interface CodeExample {
  snippets: Partial<Record<ExampleLanguage, string>>;
}

interface CodeExamplesProps {
  example: CodeExample;
}

export function CodeExamples({ example }: CodeExamplesProps) {
  const languages = EXAMPLE_LANGUAGES.filter(({ id }) => id in example.snippets);
  const [language, setLanguage] = useState<ExampleLanguage>(() => {
    const preferred = loadPreferredLanguage();
    return preferred in example.snippets ? preferred : languages[0].id;
  });
  const [isPlaygroundOpen, setIsPlaygroundOpen] = useState(false);
  // Edits are kept per language so switching tabs does not discard them.
  const [drafts, setDrafts] = useState<Partial<Record<ExampleLanguage, string>>>({});
  const activeMeta = languages.find(({ id }) => id === language)!;
  const source = example.snippets[language]!;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabRefSetters = useRef<Array<(node: HTMLButtonElement | null) => void>>(
    [],
  );

  const getTabRefSetter = useCallback((index: number) => {
    let setter = tabRefSetters.current[index];
    if (!setter) {
      setter = (node) => {
        tabRefs.current[index] = node;
      };
      tabRefSetters.current[index] = setter;
    }
    return setter;
  }, []);

  const selectLanguage = (next: ExampleLanguage) => {
    setLanguage(next);
    savePreferredLanguage(next);
  };

  const focusTabAt = (index: number) => {
    const count = languages.length;
    const nextIndex = (index + count) % count;
    selectLanguage(languages[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        focusTabAt(index + 1);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        focusTabAt(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        focusTabAt(0);
        break;
      case 'End':
        event.preventDefault();
        focusTabAt(languages.length - 1);
        break;
      default:
        break;
    }
  };

  return (
    <div className="code-examples">
      <div
        className="code-examples__tabs"
        role="tablist"
        aria-label="Example language"
      >
        {languages.map((meta, index) => (
          <button
            key={meta.id}
            ref={getTabRefSetter(index)}
            type="button"
            role="tab"
            id={`code-tab-${meta.id}`}
            className="code-examples__tab"
            aria-selected={language === meta.id}
            aria-controls="code-examples-panel"
            tabIndex={language === meta.id ? 0 : -1}
            onClick={() => selectLanguage(meta.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {meta.label}
          </button>
        ))}
      </div>
      <pre
        id="code-examples-panel"
        className="code-examples__code"
        role="tabpanel"
        aria-labelledby={`code-tab-${language}`}
        tabIndex={0}
      >
        <code>{source}</code>
      </pre>
      {isRunnable(language) ? (
        <>
          <button
            type="button"
            className="button code-examples__run"
            aria-expanded={isPlaygroundOpen}
            onClick={() => setIsPlaygroundOpen((open) => !open)}
          >
            {isPlaygroundOpen ? 'Close playground' : 'Edit and run in your browser'}
          </button>
          {isPlaygroundOpen ? (
            <PlaygroundErrorBoundary>
              <Suspense fallback={<p>Loading the playground…</p>}>
                <Playground
                  key={language}
                  language={language}
                  label={activeMeta.label}
                  source={source}
                  code={drafts[language] ?? source}
                  onCodeChange={(code) =>
                    setDrafts((current) => ({ ...current, [language]: code }))
                  }
                />
              </Suspense>
            </PlaygroundErrorBoundary>
          ) : null}
        </>
      ) : (
        <p className="code-examples__note">
          {activeMeta.label} examples are read-only here. TypeScript and Python can be edited and
          run in your browser.
        </p>
      )}
    </div>
  );
}
