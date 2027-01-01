import { patternDetails } from './pattern-details';

/** Pairs of related patterns, each listed once. */
export const patternLinks: [string, string][] = [
  ...new Map(
    patternDetails
      .flatMap(({ slug, related }) => related.map((other) => [slug, other].sort()))
      .map(([from, to]): [string, [string, string]] => [`${from}/${to}`, [from, to]]),
  ).values(),
];

export function neighbours(slug: string): string[] {
  return patternLinks
    .filter((link) => link.includes(slug))
    .map(([from, to]) => (from === slug ? to : from));
}

export interface ConfusablePair {
  /** Pattern slugs, in the same order as `tells`. */
  patterns: [string, string];
  /** Why people mix them up. */
  shared: string;
  /** What points to the first pattern and what points to the second. */
  tells: [string, string];
}

export const confusablePairs: ConfusablePair[] = [
  {
    patterns: ['strategy', 'state'],
    shared: 'Both delegate to an object that can be swapped.',
    tells: [
      'The caller picks the algorithm, and the algorithms do not know each other.',
      'The object changes its own behaviour as it moves from one state to the next.',
    ],
  },
  {
    patterns: ['adapter', 'bridge'],
    shared: 'Both put an interface in front of another class.',
    tells: [
      'Two existing classes do not fit, and you connect them afterwards.',
      'You plan two hierarchies from the start so that each can grow alone.',
    ],
  },
  {
    patterns: ['adapter', 'decorator'],
    shared: 'Both wrap one object.',
    tells: [
      'The interface changes and the behaviour stays the same.',
      'The interface stays the same and behaviour is added.',
    ],
  },
  {
    patterns: ['bridge', 'decorator'],
    shared: 'Both use composition instead of a subclass per combination.',
    tells: [
      'Two separate dimensions vary, such as shape and renderer.',
      'One object gains any number of optional extras, in layers.',
    ],
  },
  {
    patterns: ['decorator', 'proxy'],
    shared: 'Both wrap an object and keep its interface.',
    tells: [
      'The client stacks wrappers to add features.',
      'The wrapper controls access: when the object is created or who may call it.',
    ],
  },
  {
    patterns: ['adapter', 'facade'],
    shared: 'Both hide an interface you do not want to use directly.',
    tells: [
      'One class is made to match an interface that already exists.',
      'A new, simpler interface covers a whole subsystem.',
    ],
  },
  {
    patterns: ['facade', 'mediator'],
    shared: 'Both sit in the middle of several classes.',
    tells: [
      'Clients call in from outside, and the subsystem does not know the facade.',
      'The colleagues know the mediator and talk to each other through it.',
    ],
  },
  {
    patterns: ['factory-method', 'abstract-factory'],
    shared: 'Both hide which concrete class is created.',
    tells: [
      'One product, chosen by a subclass.',
      'A family of products that must match, chosen by one factory object.',
    ],
  },
  {
    patterns: ['abstract-factory', 'builder'],
    shared: 'Both create objects behind an interface.',
    tells: [
      'Each call returns one finished member of a family.',
      'Several calls prepare one complex object, which is returned at the end.',
    ],
  },
  {
    patterns: ['strategy', 'template-method'],
    shared: 'Both vary part of an algorithm.',
    tells: [
      'The whole algorithm is replaced by composition, even at run time.',
      'Single steps are replaced by inheritance, and the order is fixed.',
    ],
  },
  {
    patterns: ['strategy', 'command'],
    shared: 'Both turn behaviour into an object.',
    tells: [
      'Different ways of doing the same thing.',
      'Different things to do, kept so they can be queued, logged or undone.',
    ],
  },
  {
    patterns: ['observer', 'mediator'],
    shared: 'Both decouple objects that communicate.',
    tells: [
      'One subject broadcasts and does not care who listens.',
      'A central object knows the participants and coordinates them.',
    ],
  },
  {
    patterns: ['command', 'memento'],
    shared: 'Both are used for undo.',
    tells: [
      'Each action knows how to reverse itself.',
      'A snapshot of the state is stored and put back.',
    ],
  },
  {
    patterns: ['decorator', 'chain-of-responsibility'],
    shared: 'Both pass a call along linked objects.',
    tells: [
      'Every layer runs and forwards the call.',
      'Any handler may stop the request.',
    ],
  },
  {
    patterns: ['flyweight', 'singleton'],
    shared: 'Both share instances.',
    tells: [
      'Many shared, unchangeable instances, one per distinct value.',
      'Exactly one instance, which often has changeable state.',
    ],
  },
];
