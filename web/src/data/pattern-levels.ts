export const PATTERN_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;

export type PatternLevel = (typeof PATTERN_LEVELS)[number];

/** How hard a pattern is to apply well, judged by its moving parts and how often it is misused. */
const levels: Record<string, PatternLevel> = {
  singleton: 'Beginner',
  'factory-method': 'Beginner',
  builder: 'Beginner',
  adapter: 'Beginner',
  facade: 'Beginner',
  iterator: 'Beginner',
  observer: 'Beginner',
  strategy: 'Beginner',
  'template-method': 'Beginner',
  'abstract-factory': 'Intermediate',
  prototype: 'Intermediate',
  composite: 'Intermediate',
  decorator: 'Intermediate',
  proxy: 'Intermediate',
  'chain-of-responsibility': 'Intermediate',
  command: 'Intermediate',
  memento: 'Intermediate',
  state: 'Intermediate',
  bridge: 'Advanced',
  flyweight: 'Advanced',
  interpreter: 'Advanced',
  mediator: 'Advanced',
  visitor: 'Advanced',
};

export function patternLevel(slug: string): PatternLevel | undefined {
  return levels[slug];
}
