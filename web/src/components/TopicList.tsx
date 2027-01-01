import { topicHash, type Topic } from '../data/topics';
import { useProgress } from '../progress/progress';

interface TopicListProps {
  topics: Topic[];
}

/** Links with a summary each, and a mark on the ones already learned. */
export function TopicList({ topics }: TopicListProps) {
  const { completed } = useProgress();

  return (
    <ul className="topic-list">
      {topics.map(({ key, name, summary }) => (
        <li key={key} className="topic-list__item">
          <a className="page-link" href={topicHash(key)}>
            {name}
          </a>
          {completed.includes(key) ? <span className="topic-list__learned">Learned</span> : null}
          <p>{summary}</p>
        </li>
      ))}
    </ul>
  );
}
