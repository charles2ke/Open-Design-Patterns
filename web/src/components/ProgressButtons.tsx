import { useState } from 'react';
import { toggleBookmark, toggleCompleted, useProgress } from '../progress/progress';
import { Text } from './Text';

interface ProgressButtonsProps {
  /** Topic key such as `patterns/observer`. */
  topic: string;
}

export function ProgressButtons({ topic }: ProgressButtonsProps) {
  const { bookmarks, completed } = useProgress();
  const [message, setMessage] = useState('');

  function toggle(action: typeof toggleBookmark) {
    setMessage(
      action(topic)
        ? ''
        : 'This change could not be saved to browser storage and may be lost when you close the page.',
    );
  }

  return (
    <div className="progress-buttons">
      <button
        type="button"
        className="button"
        aria-pressed={bookmarks.includes(topic)}
        onClick={() => toggle(toggleBookmark)}
      >
        <Text id="progress.bookmark" />
      </button>
      <button
        type="button"
        className="button"
        aria-pressed={completed.includes(topic)}
        onClick={() => toggle(toggleCompleted)}
      >
        <Text id="progress.learned" />
      </button>
      <p role="status">{message}</p>
    </div>
  );
}
