import type { MessageKey } from '../i18n/messages';
import { architecturePatterns } from './architecture';
import { codeSmells } from './code-smells';
import { patterns } from './patterns';
import { refactorings } from './refactorings';
import type { CatalogEntry } from '../types/catalog-entry';

/** Section names double as the navigation labels. */
export const SECTIONS = {
  patterns: 'nav.patterns',
  architecture: 'nav.architecture',
  'code-smells': 'nav.smells',
  refactoring: 'nav.refactoring',
} as const satisfies Record<string, MessageKey>;

export type SectionId = keyof typeof SECTIONS;

export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];

/** One entry of any catalogue. Progress, bookmarks and site search work on topics. */
export interface Topic {
  /** `<section>/<slug>`, which is also the page address after `#/`. */
  key: string;
  section: SectionId;
  slug: string;
  name: string;
  group: string;
  summary: string;
  /** Further text that search looks at. */
  usage: string;
}

type TopicSource = Omit<Topic, 'key' | 'section'>;

function toTopics(section: SectionId, sources: TopicSource[]): Topic[] {
  return sources.map(({ slug, name, group, summary, usage }) => ({
    key: `${section}/${slug}`,
    section,
    slug,
    name,
    group,
    summary,
    usage,
  }));
}

interface PatternLike {
  slug: string;
  name: string;
  category: string;
  intent: string;
  useWhen: string;
}

function fromPattern({ slug, name, category, intent, useWhen }: PatternLike): TopicSource {
  return { slug, name, group: category, summary: intent, usage: useWhen };
}

function fromEntry({ slug, name, group, summary, signs }: CatalogEntry): TopicSource {
  return { slug, name, group, summary, usage: signs.join(' ') };
}

export const topics: Topic[] = [
  ...toTopics('patterns', patterns.map(fromPattern)),
  ...toTopics('architecture', architecturePatterns.map(fromPattern)),
  ...toTopics('code-smells', codeSmells.map(fromEntry)),
  ...toTopics('refactoring', refactorings.map(fromEntry)),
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

/** Topics for the keys that exist. Stored keys can outlive a renamed topic. */
export function findTopics(keys: string[]): Topic[] {
  return keys.map(findTopic).filter((topic) => topic !== undefined);
}
