import { toggleBookmark, toggleCompleted, useProgress } from '../progress/progress';
import { Text } from './Text';

interface ProgressButtonsProps {
  /** Topic key such as `patterns/observer`. */
  topic: string;
}

export function ProgressButtons({ topic }: ProgressButtonsProps) {
  const { bookmarks, completed } = useProgress();

  return (
    <div className="progress-buttons">
      <button
        type="button"
        className="button"
        aria-pressed={bookmarks.includes(topic)}
        onClick={() => toggleBookmark(topic)}
      >
        <Text id="progress.bookmark" />
      </button>
      <button
        type="button"
        className="button"
        aria-pressed={completed.includes(topic)}
        onClick={() => toggleCompleted(topic)}
      >
        <Text id="progress.learned" />
      </button>
    </div>
  );
}
