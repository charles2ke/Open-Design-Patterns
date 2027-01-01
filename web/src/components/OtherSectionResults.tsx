import { topics } from '../data/topics';
import { searchTopics } from '../utils/searchTopics';
import { TopicList } from './TopicList';

interface OtherSectionResultsProps {
  query: string;
}

const otherTopics = topics.filter(({ section }) => section !== 'patterns');

/** Matches outside the GoF catalogue, so that one search box covers every catalogue. */
export function OtherSectionResults({ query }: OtherSectionResultsProps) {
  const results = searchTopics(otherTopics, query);

  if (results.length === 0) {
    return null;
  }

  return (
    <section className="topic-group" aria-labelledby="other-results-title">
      <h2 id="other-results-title">Also in architecture, smells and refactoring</h2>
      <TopicList topics={results} />
    </section>
  );
}
