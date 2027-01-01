import { useEffect, useId, useRef, useState } from 'react';
import {
  MAX_OUTPUT_LINES,
  RUN_SECONDS,
  runInSandbox,
  type RunnableLanguage,
  type RunResult,
} from '../playground/sandbox';

interface PlaygroundProps {
  language: RunnableLanguage;
  /** Language name shown to the reader. */
  label: string;
  /** The published example that Reset returns to. */
  source: string;
  code: string;
  onCodeChange: (code: string) => void;
}

function describeResult(result: RunResult, hasOutput: boolean): string {
  switch (result.status) {
    case 'done':
      return hasOutput ? 'Finished.' : 'Finished without printing anything.';
    case 'error':
      return 'Stopped by an error.';
    case 'timeout':
      return `Stopped: it did not finish within ${RUN_SECONDS} seconds.`;
    case 'load-timeout':
      return 'Stopped: the runtime took too long to load.';
    case 'output-limit':
      return `Stopped: it printed more than ${MAX_OUTPUT_LINES} lines.`;
  }
}

/** Editable example that runs entirely in the reader's browser, inside a sandboxed iframe. */
export function Playground({ language, label, source, code, onCodeChange }: PlaygroundProps) {
  const editorId = useId();
  const [output, setOutput] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [isActive, setIsActive] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => () => stopRef.current(), []);

  const run = () => {
    let hasOutput = false;
    setOutput([]);
    setIsActive(true);
    setStatus(
      language === 'python'
        ? 'Loading Python (about 13 MB the first time)…'
        : 'Preparing…',
    );
    stopRef.current = runInSandbox(language, code, {
      onStart: () => setStatus('Running…'),
      onOutput: (line) => {
        hasOutput = true;
        setOutput((lines) => [...lines, line]);
      },
      onEnd: (result) => {
        setIsActive(false);
        setStatus(describeResult(result, hasOutput));
        if (result.status === 'error') {
          setOutput((lines) => [...lines, result.message]);
        }
      },
    });
  };

  const stop = () => {
    stopRef.current();
    setIsActive(false);
    setStatus('Stopped.');
  };

  const reset = () => {
    stopRef.current();
    setIsActive(false);
    setOutput([]);
    setStatus('Example restored.');
    onCodeChange(source);
  };

  return (
    <div className="playground">
      <label className="playground__label" htmlFor={editorId}>
        Edit the {label} example
      </label>
      <textarea
        id={editorId}
        className="playground__editor"
        value={code}
        rows={Math.min(Math.max(code.split('\n').length + 1, 8), 28)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        onChange={(event) => onCodeChange(event.target.value)}
      />
      <div className="playground__actions">
        {isActive ? (
          <button type="button" className="button" onClick={stop}>
            Stop
          </button>
        ) : (
          <button type="button" className="button button--primary" onClick={run}>
            Run
          </button>
        )}
        <button type="button" className="button" onClick={reset}>
          Reset
        </button>
        <p className="playground__status" role="status">
          {status}
        </p>
      </div>
      <pre className="playground__output" role="log" aria-label="Program output" tabIndex={0}>
        {output.join('\n')}
      </pre>
      <p className="playground__note">
        Runs only in your browser, in a sandbox without network access.
        {language === 'typescript' ? ' Types are removed before running, not checked.' : null}
      </p>
    </div>
  );
}
