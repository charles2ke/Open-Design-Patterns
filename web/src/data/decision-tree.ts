export interface DecisionOption {
  label: string;
  /** Another question, or the slug of the pattern that fits. */
  next: DecisionQuestion | string;
}

export interface DecisionQuestion {
  question: string;
  options: DecisionOption[];
}

export const decisionTree: DecisionQuestion = {
  question: 'What do you need help with?',
  options: [
    {
      label: 'Creating objects',
      next: {
        question: 'What makes creating them difficult?',
        options: [
          { label: 'There must be exactly one instance', next: 'singleton' },
          { label: 'An object needs many steps or options', next: 'builder' },
          { label: 'Copying a prepared object is easier than building one', next: 'prototype' },
          { label: 'Subclasses should decide which class to create', next: 'factory-method' },
          { label: 'Several objects must belong to the same family', next: 'abstract-factory' },
        ],
      },
    },
    {
      label: 'Combining classes and objects',
      next: {
        question: 'What should the combination achieve?',
        options: [
          { label: 'Make an existing interface fit another one', next: 'adapter' },
          { label: 'Give a complicated subsystem a simple entry point', next: 'facade' },
          { label: 'Treat single objects and groups the same way', next: 'composite' },
          { label: 'Let two dimensions vary independently', next: 'bridge' },
          { label: 'Keep a huge number of similar objects in memory', next: 'flyweight' },
          {
            label: 'Put a layer around an object without changing its interface',
            next: {
              question: 'What does the layer do?',
              options: [
                { label: 'Add optional behaviour that can be stacked', next: 'decorator' },
                { label: 'Control access, loading or caching', next: 'proxy' },
              ],
            },
          },
        ],
      },
    },
    {
      label: 'Behaviour and communication',
      next: {
        question: 'Which of these is closest?',
        options: [
          {
            label: 'The same task has to be done in different ways',
            next: {
              question: 'What decides which way is used?',
              options: [
                { label: 'The caller chooses an algorithm', next: 'strategy' },
                { label: 'The current state of the object', next: 'state' },
                { label: 'A subclass fills in steps of a fixed procedure', next: 'template-method' },
              ],
            },
          },
          {
            label: 'Objects have to communicate without depending on each other',
            next: {
              question: 'How do they communicate?',
              options: [
                { label: 'One object announces changes to any number of others', next: 'observer' },
                { label: 'Many objects talk to many others', next: 'mediator' },
                {
                  label: 'A request goes to whichever object can handle it',
                  next: 'chain-of-responsibility',
                },
              ],
            },
          },
          {
            label: 'Actions or earlier states have to be kept',
            next: {
              question: 'What do you want to keep?',
              options: [
                { label: 'Actions, to queue, log or undo them', next: 'command' },
                { label: 'Snapshots of an object, to restore it later', next: 'memento' },
              ],
            },
          },
          {
            label: 'A collection or tree has to be processed',
            next: {
              question: 'What do you want to do with it?',
              options: [
                { label: 'Go through the elements without knowing how they are stored', next: 'iterator' },
                { label: 'Add operations without changing the element classes', next: 'visitor' },
                { label: 'Evaluate sentences of a small language', next: 'interpreter' },
              ],
            },
          },
        ],
      },
    },
  ],
};

export interface DecisionResult {
  need: string;
  slug: string;
}

/** Every answer that ends at a pattern, which doubles as a quick selection guide. */
export function decisionResults(question: DecisionQuestion = decisionTree): DecisionResult[] {
  return question.options.flatMap(({ label, next }) =>
    typeof next === 'string' ? [{ need: label, slug: next }] : decisionResults(next),
  );
}
