import type { Topic } from '../data/topics';
import { includesQuery, search } from './search';

export function searchTopics(topics: Topic[], query: string): Topic[] {
  return search(topics, query, ({ name, group, summary, usage }, text) =>
    includesQuery([name, group, summary, usage], text),
  );
}
