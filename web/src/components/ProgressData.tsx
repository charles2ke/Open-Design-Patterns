import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  EMPTY_PROGRESS,
  getProgress,
  parseProgress,
  replaceProgress,
} from '../progress/progress';

function downloadProgress() {
  const file = new Blob([JSON.stringify(getProgress(), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'design-bible-progress.json';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Export, import and reset. Import and reset replace everything, so each says so first. */
export function ProgressData() {
  const [message, setMessage] = useState('');
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const wasConfirmingReset = useRef(false);

  useEffect(() => {
    if (wasConfirmingReset.current && !isConfirmingReset) {
      resetButtonRef.current?.focus();
    }
    wasConfirmingReset.current = isConfirmingReset;
  }, [isConfirmingReset]);

  async function importProgress(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    const imported = parseProgress(await file.text());
    // Cleared so that choosing the same file again still fires a change event.
    input.value = '';
    if (imported === null) {
      setMessage('That file is not a Design Bible progress export. Nothing was changed.');
      return;
    }
    setMessage(
      replaceProgress(imported)
        ? 'Progress imported.'
        : 'Progress imported for this visit, but could not be saved to browser storage.',
    );
  }

  function reset() {
    const saved = replaceProgress(EMPTY_PROGRESS);
    setIsConfirmingReset(false);
    setMessage(
      saved
        ? 'Progress reset.'
        : 'Progress reset for this visit, but the saved data could not be cleared and may return after reload.',
    );
  }

  return (
    <section className="pattern-detail__section" aria-labelledby="progress-data-title">
      <h2 id="progress-data-title">Your data</h2>
      <p>
        <label htmlFor="progress-import">
          Import an exported file (replaces the progress in this browser)
        </label>
        <br />
        <input
          id="progress-import"
          type="file"
          accept="application/json,.json"
          onChange={importProgress}
        />
      </p>
      <div className="progress-buttons">
        <button type="button" className="button" onClick={downloadProgress}>
          Export progress
        </button>
        {isConfirmingReset ? (
          <>
            <button type="button" className="button button--danger" onClick={reset}>
              Yes, delete all progress
            </button>
            <button
              type="button"
              className="button"
              autoFocus
              onClick={() => setIsConfirmingReset(false)}
            >
              Keep my progress
            </button>
          </>
        ) : (
          <button
            ref={resetButtonRef}
            type="button"
            className="button button--danger"
            onClick={() => setIsConfirmingReset(true)}
          >
            Reset progress
          </button>
        )}
      </div>
      <p role="status">{message}</p>
    </section>
  );
}
