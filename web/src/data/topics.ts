import { patterns } from './patterns';

export const SECTIONS = {
  patterns: 'Design patterns',
} as const;

export type SectionId = keyof typeof SECTIONS;

/** One entry of any catalogue. Progress, bookmarks and site search work on topics. */
export interface Topic {
  /** `<section>/<slug>`, which is also the page address after `#/`. */
  key: string;
  section: SectionId;
  slug: string;
  name: string;
  group: string;
  summary: string;
}

type TopicSource = Pick<Topic, 'slug' | 'name' | 'group' | 'summary'>;

function toTopics(section: SectionId, sources: TopicSource[]): Topic[] {
  return sources.map(({ slug, name, group, summary }) => ({
    key: `${section}/${slug}`,
    section,
    slug,
    name,
    group,
    summary,
  }));
}

export const topics: Topic[] = [
  ...toTopics(
    'patterns',
    patterns.map(({ slug, name, category, intent }) => ({
      slug,
      name,
      group: category,
      summary: intent,
    })),
  ),
];

const topicsByKey = new Map(topics.map((topic) => [topic.key, topic]));

export function findTopic(key: string): Topic | undefined {
  return topicsByKey.get(key);
}

export function topicsInSection(section: SectionId): Topic[] {
  return topics.filter((topic) => topic.section === section);
}

export function topicHash(key: string): string {
  return `#/${key}`;
}
